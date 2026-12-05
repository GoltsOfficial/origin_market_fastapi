#!/bin/sh
set -e

echo "==> Waiting for database..."
i=0
until python -c "
from app.database import engine
from sqlalchemy import text
with engine.connect() as c:
    c.execute(text('SELECT 1'))
" 2>/dev/null; do
  i=$((i + 1))
  if [ "$i" -ge 30 ]; then
    echo "Database not ready after 30s, continuing anyway..."
    break
  fi
  echo "  DB not ready, retry $i/30..."
  sleep 1
done

echo "==> Alembic upgrade head"
alembic upgrade head

echo "==> Bootstrap admin (if missing)"
python scripts/create_admin.py || true

echo "==> Starting uvicorn"
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}"
