#!/bin/bash

# --- Configuration ---
PROJECT_ROOT="/home/ubuntu/projects/dsa_tracker_dev"
PROD_PROJECT_ROOT="/home/ubuntu/projects/dsa_tracker"
FRONTEND_DIR="$PROJECT_ROOT/frontend"
BACKEND_DIR="$PROJECT_ROOT/backend"
VENV_PATH="$BACKEND_DIR/venv/bin/activate"
PORT=5060 # Updated to match Nginx dev config

# Single Docker Container Config
DB_CONTAINER="dsa_postgres"
DB_USER="devuser" # Your master user
PROD_DB_NAME="dsa_tracker"
DEV_DB_NAME="dsa_tracker_dev"

# Static Paths
PROD_UPLOADS="$PROD_PROJECT_ROOT/static/uploads"
DEV_UPLOADS="$PROJECT_ROOT/static/uploads"

echo "🚀 Starting DEV Deployment Update..."

# 0. Sync Environment (Prod -> Dev)
read -p "❓ Do you want to clone Prod DB & Media to Dev? (y/n): " confirm
if [[ $confirm == [yY] || $confirm == [yY][eE][sS] ]]; then
    echo "🗄️  Step 0a: Cloning Production Database to Dev (Same Container)..."

    # 1. Kill connections to the DEV database specifically
    docker exec -u postgres $DB_CONTAINER psql -c \
    "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '$DEV_DB_NAME' AND pid <> pg_backend_pid();"

    # 2. Check if Dev DB exists, if not create it; otherwise, recreate it for a clean slate
    docker exec -u postgres $DB_CONTAINER psql -c "DROP DATABASE IF EXISTS $DEV_DB_NAME;"
    docker exec -u postgres $DB_CONTAINER psql -c "CREATE DATABASE $DEV_DB_NAME;"

    # 3. Perform the Dump from Prod and Restore to Dev
    # Using PGPASSWORD here if environment requires it, or relying on Docker peer auth
    docker exec -t $DB_CONTAINER pg_dump -U $DB_USER $PROD_DB_NAME | \
    docker exec -i $DB_CONTAINER psql -U $DB_USER -d $DEV_DB_NAME

    echo "🖼️  Step 0b: Syncing Static Media..."
    if [ -d "$PROD_UPLOADS" ]; then
        mkdir -p "$DEV_UPLOADS"
        # Syncing from the actual PROD root to the DEV root
        cp -r "$PROD_UPLOADS/." "$DEV_UPLOADS/"
        echo "✅ Media synced from $PROD_UPLOADS"
    else
        echo "⚠️  Source Prod Uploads not found at $PROD_UPLOADS"
    fi

    echo "✅ Database and Media Sync Completed."
else
    echo "⏭️  Skipping Database Sync."
fi

---

# 1. Build Frontend
echo "📦 Building Frontend Assets..."
cd "$FRONTEND_DIR" || { echo "❌ Frontend directory not found"; exit 1; }
npm run build:dev

# 2. Prepare Backend
echo "🐍 Setting up Backend..."
cd "$BACKEND_DIR" || { echo "❌ Backend directory not found"; exit 1; }

if [ -f "$VENV_PATH" ]; then
    source "$VENV_PATH"
else
    echo "❌ Virtual environment not found at $VENV_PATH"
    exit 1
fi

# 3. Port Cleanup
echo "🧹 Clearing existing processes on port $PORT..."
fuser -k $PORT/tcp 2>/dev/null || echo "No existing process found on port $PORT."

# 4. Launch Gunicorn
echo "🔥 Launching Gunicorn on localhost:$PORT..."
# Added --daemon to ensure it stays alive properly
nohup gunicorn wsgi:app \
    --bind 127.0.0.1:$PORT \
    --workers 4 \
    --access-logfile access.log \
    --error-logfile error.log \
    --reload \
    > /dev/null 2>&1 &

# 5. Final Verification
sleep 2
if pgrep -f "gunicorn.*$PORT" > /dev/null; then
    echo "✅ Dev Application Started Successfully on 127.0.0.1:$PORT"
    echo "🔗 Nginx is now proxying traffic to this internal address."
else
    echo "❌ Gunicorn failed to start. Check backend/error.log for details."
fi