"""Session JWT helpers. The token travels only in an httpOnly cookie."""
from __future__ import annotations

from datetime import UTC, datetime, timedelta

import jwt

COOKIE_NAME = "ww_session"
TOKEN_TTL = timedelta(days=7)
ALGORITHM = "HS256"
MIN_SECRET_LENGTH = 32


def require_secret(secret: str | None) -> str:
    if not secret or len(secret) < MIN_SECRET_LENGTH:
        raise RuntimeError(f"JWT_SECRET must be set and at least {MIN_SECRET_LENGTH} characters")
    return secret


def create_token(user_id: str, secret: str, now: datetime | None = None) -> str:
    issued = now or datetime.now(UTC)
    payload = {"sub": user_id, "iat": issued, "exp": issued + TOKEN_TTL}
    return jwt.encode(payload, require_secret(secret), algorithm=ALGORITHM)


def decode_token(token: str, secret: str) -> str | None:
    """Return the user id, or None for any invalid or expired token."""
    try:
        payload = jwt.decode(
            token,
            require_secret(secret),
            algorithms=[ALGORITHM],
            options={"require": ["exp", "sub", "iat"]},
        )
    except jwt.PyJWTError:
        return None
    sub = payload.get("sub")
    return sub if isinstance(sub, str) else None
