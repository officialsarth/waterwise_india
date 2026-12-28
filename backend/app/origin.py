"""Cross-site request guard for state-changing methods, on top of SameSite cookies."""
from __future__ import annotations

UNSAFE_METHODS = frozenset({"POST", "PUT", "PATCH", "DELETE"})


def origin_allowed(method: str, origin: str | None, site_url: str) -> bool:
    """Requests without an Origin header (curl, server-side tools) pass. Browsers always send
    Origin on cross-site unsafe requests, so a mismatch is rejected."""
    if method.upper() not in UNSAFE_METHODS or origin is None:
        return True
    return origin.rstrip("/") == site_url.rstrip("/")
