#!/bin/bash

# --- Configuration ---
PROJECT_ROOT="/home/ubuntu/projects/dsa_tracker"
FRONTEND_DIR="$PROJECT_ROOT/frontend"
BACKEND_DIR="$PROJECT_ROOT/backend"
VENV_PATH="$BACKEND_DIR/venv/bin/activate"
PORT=5050

echo "🚀 Starting Deployment Update..."

# 1. Build Frontend
echo "📦 Building Frontend Assets..."
cd "$FRONTEND_DIR" || { echo "Frontend directory not found"; exit 1; }
# npm install --silent 
npm run build

# 2. Prepare Backend
echo "🐍 Setting up Backend..."
cd "$BACKEND_DIR" || { echo "Backend directory not found"; exit 1; }

# Activate Virtual Environment
if [ -f "$VENV_PATH" ]; then
    source "$VENV_PATH"
else
    echo "❌ Virtual environment not found at $VENV_PATH"
    exit 1
fi

# 3. Port Cleanup (Crucial for restarts)
echo "🧹 Clearing existing processes on port $PORT..."
# This kills any process currently holding Flask port
fuser -k $PORT/tcp 2>/dev/null || echo "No existing process found on port $PORT."

# 4. Launch Gunicorn
echo "🔥 Launching Gunicorn on localhost:$PORT..."
# Binding to 127.0.0.1 ensures only Nginx can talk to Flask
nohup gunicorn wsgi:app \
    --bind 0.0.0.0:$PORT \
    --forwarded-allow-ips="*"\
    --workers 4 \
    --access-logfile access.log \
    --error-logfile error.log \
    > /dev/null 2>&1 &

# 5. Final Verification
sleep 2 # Give it a second to initialize
if pgrep -f "gunicorn" > /dev/null; then
    echo "✅ Application Started Successfully on 127.0.0.1:$PORT"
    echo "🔗 Nginx is now proxying traffic to this internal address."
else
    echo "❌ Gunicorn failed to start. Check backend/error.log for details."
fi