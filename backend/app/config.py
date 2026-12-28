from __future__ import annotations

import json
import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any


def shared_dir() -> Path:
    """Folder holding config shared with the frontend (site name, validation limits).

    Defaults to <repo root>/shared. Set SHARED_DIR to override when deploying
    the backend from a different root.
    """
    override = os.getenv("SHARED_DIR")
    if override:
        return Path(override)
    return Path(__file__).resolve().parents[2] / "shared"


@lru_cache(maxsize=None)
def load_shared(name: str) -> dict[str, Any]:
    with (shared_dir() / name).open(encoding="utf-8") as fh:
        data: dict[str, Any] = json.load(fh)
    return data


def normalize_database_url(url: str) -> str:
    """Return a SQLAlchemy URL that uses the psycopg 3 driver for PostgreSQL."""
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://") :]
    if url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url[len("postgresql://") :]
    return url


@dataclass(frozen=True)
class Settings:
    database_url: str
    site_url: str
    phreeqc_enabled: bool
    jwt_secret: str | None = None
    cookie_secure: bool = True
    # Number of reverse proxies in front of the app that append to X-Forwarded-For.
    trusted_proxy_hops: int = 1


def _truthy(value: str | None) -> bool:
    return (value or "").strip().lower() in {"1", "true", "yes", "on"}


def _int(value: str | None, default: int) -> int:
    try:
        return int(value) if value is not None and value.strip() else default
    except ValueError:
        return default


def get_settings() -> Settings:
    raw_url = os.getenv("DATABASE_URL")
    if not raw_url:
        raise RuntimeError("DATABASE_URL is not set")
    return Settings(
        database_url=normalize_database_url(raw_url),
        site_url=os.getenv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000"),
        phreeqc_enabled=_truthy(os.getenv("PHREEQC_ENABLED")),
        jwt_secret=os.getenv("JWT_SECRET") or None,
        cookie_secure=_truthy(os.getenv("COOKIE_SECURE", "true")),
        trusted_proxy_hops=max(0, _int(os.getenv("TRUSTED_PROXY_HOPS"), 1)),
    )


SITE = load_shared("site.config.json")
LIMITS = load_shared("limits.json")
