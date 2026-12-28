from __future__ import annotations

import uuid

from fastapi import Depends, Request
from sqlalchemy.orm import Session

from app.config import get_settings
from app.db import get_session
from app.errors import ApiError
from app.models import User
from app.tokens import COOKIE_NAME, decode_token, require_secret


def current_user(request: Request, db: Session = Depends(get_session)) -> User:
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        raise ApiError(401, "Sign in to continue.")
    secret = require_secret(get_settings().jwt_secret)
    user_id = decode_token(token, secret)
    if user_id is None:
        raise ApiError(401, "Your session has expired. Sign in again.")
    try:
        key = uuid.UUID(user_id)
    except ValueError:
        raise ApiError(401, "Your session has expired. Sign in again.") from None
    user = db.get(User, key)
    if user is None:
        raise ApiError(401, "Your session has expired. Sign in again.")
    return user
