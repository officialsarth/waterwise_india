"""In-memory sliding-window rate limiter.

State is per process. With several workers each one counts separately, so the effective limit is
the configured limit times the number of workers. That is acceptable for a small deployment.
"""
from __future__ import annotations

import threading
import time
from collections import deque
from collections.abc import Callable


class RateLimiter:
    def __init__(self, clock: Callable[[], float] = time.monotonic) -> None:
        self._clock = clock
        self._hits: dict[str, tuple[deque[float], float]] = {}
        self._lock = threading.Lock()
        self._max_keys = 20000

    def check(self, key: str, limit: int, window_s: float) -> float:
        """Record a hit. Return 0 if allowed, otherwise seconds until a slot frees up."""
        now = self._clock()
        with self._lock:
            if len(self._hits) > self._max_keys:
                self._evict(now)
            hits, _ = self._hits.get(key, (deque(), window_s))
            cutoff = now - window_s
            while hits and hits[0] <= cutoff:
                hits.popleft()
            if len(hits) >= limit:
                self._hits[key] = (hits, window_s)
                return max(hits[0] + window_s - now, 0.001)
            hits.append(now)
            self._hits[key] = (hits, window_s)
            return 0.0

    def _evict(self, now: float) -> None:
        stale = [k for k, (h, w) in self._hits.items() if not h or h[-1] <= now - w]
        for k in stale:
            del self._hits[k]

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


def client_ip(xff: str | None, peer: str | None, hops: int) -> str:
    """Client address from X-Forwarded-For, counting back over trusted proxies.

    Entries further left than the trusted hops can be forged by the client, so only the entry
    that many places from the right is used. Without enough entries the socket peer is used.
    """
    if xff and hops > 0:
        parts = [p.strip() for p in xff.split(",") if p.strip()]
        if len(parts) >= hops:
            return parts[-hops]
    return peer or "unknown"
