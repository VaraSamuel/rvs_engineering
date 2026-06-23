#!/bin/bash
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"

# Postgres via Docker
echo "Starting PostgreSQL..."
docker rm -f rvs_db 2>/dev/null || true
docker run -d --name rvs_db \
  -e POSTGRES_DB=rvs_dev \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgres:16-alpine

echo "Waiting for Postgres to be ready..."
until docker exec rvs_db pg_isready -U postgres -q 2>/dev/null; do sleep 1; done

# Backend
echo "Setting up backend..."
cd "$ROOT/backend"
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt -q

cat > .env <<EOF
DATABASE_URL=postgresql://postgres:postgres@localhost/rvs_dev
CORS_ORIGINS=http://localhost:3000
EOF

uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

# Frontend
echo "Starting frontend..."
cd "$ROOT/frontend"
cp .env.local.example .env.local 2>/dev/null || true
npm run dev &
FRONTEND_PID=$!

echo ""
echo "  App    → http://localhost:3000"
echo "  Admin  → http://localhost:3000/admin"
echo "  Data   → http://localhost:3000/data"
echo "  API    → http://localhost:8000"
echo ""
echo "Ctrl+C to stop everything"

cleanup() {
  echo "Shutting down..."
  kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
  docker stop rvs_db 2>/dev/null || true
}
trap cleanup EXIT INT TERM
wait $BACKEND_PID $FRONTEND_PID
