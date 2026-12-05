"""Точка входа FastAPI-приложения."""

from fastapi import FastAPI

app = FastAPI(title="Origin Market")


@app.get("/")
def root():
    return {
        "message": "Origin Market API. Docs: /docs",
    }
