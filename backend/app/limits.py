from __future__ import annotations

import math

from fastapi import Request

from app.config import get_settings
from app.errors import ApiError
from app.ratelimit import RateLimiter, client_ip

limiter = RateLimiter()


def enforce(
    request: Request, name: str, limit: int, window_s: float, extra: str | None = None
) -> None:
    """Rate limit by client address, and also by `extra` (a username or user id) when given."""
    hops = get_settings().trusted_proxy_hops
    peer = request.client.host if request.client else None
    ip = client_ip(request.headers.get("x-forwarded-for"), peer, hops)
    keys = [f"{name}:ip:{ip}"]
    if extra:
        keys.append(f"{name}:id:{extra}")
    for key in keys:
        wait = limiter.check(key, limit, window_s)
        if wait > 0:
            minutes = max(1, math.ceil(wait / 60))
            raise ApiError(
                429,
                f"Too many attempts. Try again in about {minutes} minute"
                f"{'s' if minutes != 1 else ''}.",
                headers={"Retry-After": str(math.ceil(wait))},
            )
