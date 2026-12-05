# Origin Market

Монорепозиторий учебного магазина:

| Часть | Стек | Папка |
|-------|------|--------|
| **Backend** | FastAPI + SQLAlchemy + SQLAdmin + YooKassa | `backend/` |
| **Frontend** | Next.js 15 (App Router) + TypeScript | `frontend/` |

## Быстрый старт (Docker)

```bash
cp .env.example .env
docker compose up --build
```

| Сервис | URL |
|--------|-----|
| Магазин (Next.js) | http://localhost:3000 |
| API / Docs | http://localhost:8000/docs |
| SQLAdmin | http://localhost:8000/admin |

Админ: **admin** / **admin12345**

## Локальная разработка

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
cp ../.env.example ../.env
alembic upgrade head
python scripts/create_admin.py
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Открой http://localhost:3000 — API по умолчанию `http://localhost:8000`.

## Тесты backend

```bash
cd backend
pytest --cov=app --cov-fail-under=80
```

## Структура

```
backend/
  app/
  alembic/
  scripts/
  tests/
  Dockerfile
frontend/
  src/app/
  src/components/
  src/lib/
  Dockerfile
docker-compose.yml
```
