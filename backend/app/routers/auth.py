from __future__ import annotations

from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import get_settings
from app.db import get_session
from app.deps import current_user
from app.errors import ApiError
from app.limits import enforce
from app.models import User
from app.schemas import LoginIn, PasswordConfirm, SignUp, UserOut
from app.security import dummy_hash, hash_password, needs_rehash, verify_password
from app.tokens import COOKIE_NAME, TOKEN_TTL, create_token, require_secret

router = APIRouter(prefix="/auth", tags=["auth"])

TAKEN = "That username is already taken."


def _start_session(response: Response, user: User) -> None:
    settings = get_settings()
    token = create_token(str(user.id), require_secret(settings.jwt_secret))
    response.set_cookie(
        COOKIE_NAME,
        token,
        max_age=int(TOKEN_TTL.total_seconds()),
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        path="/",
    )


@router.post("/signup", status_code=201, response_model=UserOut)
def signup(
    body: SignUp, request: Request, response: Response, db: Session = Depends(get_session)
) -> UserOut:
    enforce(request, "signup", 5, 3600)
    key = body.username.lower()
    if db.scalar(select(User.id).where(User.username_key == key)) is not None:
        raise ApiError(409, TAKEN, field="username")
    user = User(username=body.username, username_key=key, password_hash=hash_password(body.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise ApiError(409, TAKEN, field="username") from None
    _start_session(response, user)
    return UserOut(username=user.username)


@router.post("/login", response_model=UserOut)
def login(
    body: LoginIn, request: Request, response: Response, db: Session = Depends(get_session)
) -> UserOut:
    key = body.username.lower()
    enforce(request, "login", 10, 900, extra=key)
    user = db.scalar(select(User).where(User.username_key == key))
    ok = verify_password(body.password, user.password_hash if user else dummy_hash())
    if user is None or not ok:
        raise ApiError(401, "Incorrect username or password.")
    if needs_rehash(user.password_hash):
        user.password_hash = hash_password(body.password)
        db.commit()
    _start_session(response, user)
    return UserOut(username=user.username)


@router.post("/logout", status_code=204)
def logout() -> Response:
    response = Response(status_code=204)
    settings = get_settings()
    response.delete_cookie(
        COOKIE_NAME, path="/", secure=settings.cookie_secure, httponly=True, samesite="lax"
    )
    return response


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(current_user)) -> UserOut:
    return UserOut(username=user.username)


@router.post("/delete-account", status_code=204)
def delete_account(
    body: PasswordConfirm,
    request: Request,
    user: User = Depends(current_user),
    db: Session = Depends(get_session),
) -> Response:
    """Delete the account and, through database cascade, every sample and analysis it owns."""
    enforce(request, "delete-account", 5, 900, extra=str(user.id))
    if not verify_password(body.password, user.password_hash):
        raise ApiError(403, "Incorrect password.", field="password")
    db.delete(user)
    db.commit()
    response = Response(status_code=204)
    response.delete_cookie(
        COOKIE_NAME, path="/", secure=get_settings().cookie_secure, httponly=True, samesite="lax"
    )
    return response
