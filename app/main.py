"""Точка входа FastAPI-приложения."""

from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware
from starlette.staticfiles import StaticFiles

from app import models  # noqa: F401
from app.admin import setup_admin
from app.config import settings
from app.database import Base, engine
from app.routers import admin as admin_router
from app.routers import auth, cart, catalog, payments, reviews

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Origin Market")

app.add_middleware(SessionMiddleware, secret_key=settings.secret_key)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(catalog.router)
app.include_router(cart.router)
app.include_router(admin_router.router)
app.include_router(payments.router)
app.include_router(reviews.router)

setup_admin(app)

app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/")
def root():
    return {
        "message": "Origin Market API. Admin: /admin, Docs: /docs, Shop: /static/index.html"
    }
