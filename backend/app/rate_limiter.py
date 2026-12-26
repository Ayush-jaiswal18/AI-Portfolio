import math
import time
from threading import Lock


class InMemoryRateLimiter:
    def __init__(self, limit: int, window_seconds: int) -> None:
        if limit <= 0 or window_seconds <= 0:
            raise ValueError("Rate limit settings must be positive.")
        self._limit = limit
        self._window_seconds = window_seconds
        self._buckets: dict[str, tuple[int, int]] = {}
        self._lock = Lock()

    def check(self, client_key: str) -> int | None:
        now = time.monotonic()
        window = int(now // self._window_seconds)

        with self._lock:
            self._buckets = {
                key: bucket
                for key, bucket in self._buckets.items()
                if bucket[0] >= window
            }
            bucket_window, count = self._buckets.get(client_key, (window, 0))
            if bucket_window != window:
                count = 0

            if count >= self._limit:
                remaining = ((window + 1) * self._window_seconds) - now
                return max(1, math.ceil(remaining))

            self._buckets[client_key] = (window, count + 1)
            return None
