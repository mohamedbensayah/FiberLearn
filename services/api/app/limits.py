"""Request-size and per-account rate limits.

Counters live in process memory: correct for the single Render instance, reset on
restart. A shared store is needed before running more than one instance.
"""

import json
import math
import time
from collections import deque
from threading import Lock
from typing import Annotated

from fastapi import Depends, HTTPException, Request

from app.auth import require_user

# A project document is at most 1 MB; the rest covers name, description and JSON framing.
MAX_REQUEST_BYTES = 1_100_000
WINDOW_SECONDS = 60
READS_PER_WINDOW = 120
WRITES_PER_WINDOW = 30


class RateLimiter:
    def __init__(self, clock=time.monotonic):
        self.clock = clock
        self.hits: dict[tuple[str, str], deque[float]] = {}
        self.lock = Lock()

    def retry_after(self, key: tuple[str, str], limit: int) -> int:
        """Record a hit. Return 0 if allowed, otherwise the seconds to wait."""
        now = self.clock()
        with self.lock:
            if len(self.hits) > 10_000:
                self.hits = {k: v for k, v in self.hits.items() if v[-1] > now - WINDOW_SECONDS}
            queue = self.hits.setdefault(key, deque())
            while queue and queue[0] <= now - WINDOW_SECONDS:
                queue.popleft()
            if len(queue) >= limit:
                return max(1, math.ceil(queue[0] + WINDOW_SECONDS - now))
            queue.append(now)
            return 0


limiter = RateLimiter()


def limited_user(
    request: Request, user: Annotated[dict[str, str], Depends(require_user)]
) -> dict[str, str]:
    read = request.method == "GET"
    wait = limiter.retry_after(
        (user["sub"], "read" if read else "write"),
        READS_PER_WINDOW if read else WRITES_PER_WINDOW,
    )
    if wait:
        raise HTTPException(
            status_code=429,
            detail="Too many requests",
            headers={"Retry-After": str(wait)},
        )
    return user


class RequestSizeLimit:
    """Reject oversized bodies, whether or not the client declares Content-Length."""

    def __init__(self, app, max_bytes: int = MAX_REQUEST_BYTES):
        self.app = app
        self.max_bytes = max_bytes

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        headers = dict(scope["headers"])
        declared = headers.get(b"content-length", b"0")
        if declared.isdigit() and int(declared) > self.max_bytes:
            return await self._reject(send)

        # The body is read here, before routing, so the limit cannot be turned into a
        # parsing error further down.
        messages = []
        received = 0
        while True:
            message = await receive()
            messages.append(message)
            if message["type"] != "http.request":
                break
            received += len(message.get("body", b""))
            if received > self.max_bytes:
                return await self._reject(send)
            if not message.get("more_body", False):
                break

        async def replay():
            return messages.pop(0) if messages else await receive()

        await self.app(scope, replay, send)

    @staticmethod
    async def _reject(send):
        body = json.dumps({"detail": "Request body is too large"}).encode()
        await send(
            {
                "type": "http.response.start",
                "status": 413,
                "headers": [(b"content-type", b"application/json")],
            }
        )
        await send({"type": "http.response.body", "body": body})
