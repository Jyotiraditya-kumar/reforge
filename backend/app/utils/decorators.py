import json
from functools import wraps
from flask import request, jsonify
from flask_login import current_user
from app import redis as redis_client

# Centralized prefix for all Reforge Cache keys
CACHE_BASE = "cache:{user_id}:"

def cache_response(timeout=300):
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            user_id = current_user.id if current_user.is_authenticated else "guest"
            # Build the base: cache:{user_id}:/api/workspaces/all
            base_key = CACHE_BASE.replace("{user_id}", str(user_id))
            cache_key = f"{base_key}{request.path}:{hash(frozenset(request.args.items()))}"

            cached_val = redis_client.get(cache_key)
            if cached_val:
                return jsonify(json.loads(cached_val))

            response = f(*args, **kwargs)
            
            if isinstance(response, tuple):
                data, status_code = response
            else:
                data, status_code = response, 200

            if status_code == 200:
                payload = data.get_json() if hasattr(data, 'get_json') else data
                redis_client.setex(cache_key, timeout, json.dumps(payload))

            return response
        return decorated_function
    return decorator

def de_cache(relative_pattern):
    """
    relative_pattern: The part after /api (e.g., "/workspaces/all*")
    """
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            response = f(*args, **kwargs)
            
            if isinstance(response, tuple):
                _, status_code = response
            else:
                status_code = 200

            if 200 <= status_code < 300:
                user_id = current_user.id if current_user.is_authenticated else "guest"
                base = CACHE_BASE.format(user_id=user_id)                
                formatted_rel = relative_pattern.format(**kwargs)                
                clean_rel = formatted_rel if formatted_rel.startswith('/') else f"/{formatted_rel}"
                full_pattern = f"{base}/api{clean_rel}"
                for key in redis_client.scan_iter(match=full_pattern):
                    redis_client.delete(key)
            return response
        return decorated_function
    return decorator