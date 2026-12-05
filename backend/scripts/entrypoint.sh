#!/bin/sh
set -e

echo "==> Waiting for database..."
sleep 1

echo "==> Alembic upgrade head"
alembic upgrade head

echo "==> Bootstrap admin (if missing)"
python scripts/create_admin.py || true

echo "==> Starting uvicorn"
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}"
