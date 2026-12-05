# Origin Market (FastAPI)

Учебный интернет-магазин на **FastAPI** + **SQLAdmin** + **PostgreSQL** + **ЮKassa**.

Репозиторий переписан с **чистой последовательной историей коммитов** — по шагам видно, как проект разрастается.

Источник логики: [GoltsOfficial/fastapi_market](https://github.com/GoltsOfficial/fastapi_market).

## История коммитов (логика роста)

1. Scaffold — README, requirements, пустой app
2. Config + database
3. Models (User, Category, Product, Order, Review)
4. Security, schemas, deps
5. Auth router + email
6. Catalog API
7. Cart, orders, YooKassa
8. Reviews + admin API
9. SQLAdmin + wiring main
10. Docker + scripts
11. Alembic (одна начальная миграция)
12. Frontend (static)
13. CI
14. Tests: fixtures / unit / auth+catalog / cart+payments+reviews+admin
15. Docker publish workflow

## Возможности

- Каталог категорий и товаров (цены в копейках, остатки, скидки)
- Корзина, заказы, оплата через ЮKassa (или dev-режим без ключа)
- Статусы доставки
- Отзывы после покупки
- SQLAdmin `/admin`
- JWT, сброс пароля
- Frontend в стиле DNS
- Alembic, Docker, GitHub Actions

## Быстрый старт (Docker)

```bash
cp .env.example .env && docker compose up --build
```

| Что | URL |
|-----|-----|
| Магазин | http://localhost:8000/static/index.html |
| API Docs | http://localhost:8000/docs |
| SQLAdmin | http://localhost:8000/admin |

Админ по умолчанию: **admin** / **admin12345**

## Локально без Docker

```bash
cp .env.example .env
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
alembic upgrade head
python scripts/create_admin.py
uvicorn app.main:app --reload --port 8000
```

## Тесты

```bash
pytest
pytest --cov=app --cov-report=term-missing --cov-fail-under=80
```

Структура:

```
tests/
  conftest.py       # фикстуры client / db / users
  mixins.py         # AuthMixin, CatalogMixin, OrderMixin, ReviewMixin
  test_auth.py
  test_catalog.py
  test_cart.py
  test_admin_api.py
  test_reviews.py
  test_payments.py
  test_models.py
  test_security.py
  test_deps.py
  test_config.py
  test_health.py
```

Из покрытия исключены `app/admin.py` (SQLAdmin UI) и `app/yookassa_client.py` (живой SDK).

## Структура

```
app/
  config.py, database.py, models.py
  security.py, deps.py, schemas.py
  admin.py, email_utils.py, yookassa_client.py
  routers/  (auth, catalog, cart, payments, reviews, admin)
static/
alembic/
tests/
scripts/
.github/workflows/
```
