"""Общие FastAPI-зависимости."""

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.security import verify_token

bearer = HTTPBearer(auto_error=False)


def get_optional_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User | None:
    """Вернёт User если токен валиден, иначе None. Не бросает 401."""
    if creds is None:
        return None
    try:
        username = verify_token(creds.credentials)
    except Exception:
        return None
    return db.query(User).filter(User.username == username).first()


def get_current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    """Обязательный логин — иначе 401."""
    user = get_optional_user(creds, db)
    if user is None:
        raise HTTPException(401, "Требуется авторизация")
    return user


def get_admin(user: User = Depends(get_current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(403, "Недостаточно прав")
    return user
