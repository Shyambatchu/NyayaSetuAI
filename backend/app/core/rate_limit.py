"""Small in-memory sliding-window rate limiter.

Protects the free LLM quota and the demo database on a single-process deployment
(Render free tier). Not shared across processes and reset on restart, which is
acceptable for the demo; a production deployment needs a shared store.
"""

import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request


class RateLimiter:
    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def check(self, key: str, limit: int, window_seconds: float = 60.0) -> None:
        now = time.monotonic()
        hits = self._hits[key]
        while hits and now - hits[0] > window_seconds:
            hits.popleft()
        if len(hits) >= limit:
            raise HTTPException(status_code=429, detail="rate_limited")
        hits.append(now)
        if len(self._hits) > 10_000:  # bound memory: drop idle keys
            for k in [k for k, v in self._hits.items() if not v or now - v[-1] > window_seconds]:
                del self._hits[k]

    def reset(self) -> None:
        self._hits.clear()


limiter = RateLimiter()

# Requests per minute.
MESSAGES_PER_SESSION = 15
MESSAGES_PER_CLIENT = 60  # one public IP can be a whole hall on shared Wi-Fi
SESSIONS_PER_CLIENT = 30
FEEDBACK_PER_CLIENT = 30


def client_key(request: Request) -> str:
    # Behind Render's proxy the client address is the LAST X-Forwarded-For entry the
    # proxy appended; earlier entries can be set by the client and are not trusted.
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[-1].strip()
    return request.client.host if request.client else "unknown"
