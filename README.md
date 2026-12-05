# Origin Market (FastAPI)

Учебный интернет-магазин на **FastAPI** + **SQLAdmin** + **PostgreSQL** + **ЮKassa**.

Чистая история коммитов: каждый этап — отдельный осмысленный шаг.

## Возможности (по мере появления в истории)

- Каталог категорий и товаров
- Корзина, заказы, оплата через ЮKassa (или dev-режим)
- Статусы доставки
- Отзывы и рейтинг
- SQLAdmin `/admin`
- JWT-авторизация, сброс пароля
- Frontend, Alembic, Docker, CI

## Быстрый старт

```bash
cp .env.example .env
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Документация API: http://localhost:8000/docs
