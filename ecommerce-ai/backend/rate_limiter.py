import time
from collections import defaultdict


class InMemoryRateLimiter:
    def __init__(self, per_minute: int, per_day: int):
        self.per_minute = per_minute
        self.per_day = per_day
        self.minute_requests: dict[str, list[float]] = defaultdict(list)
        self.daily_requests: dict[str, list[float]] = defaultdict(list)

    def is_allowed(self, client_key: str) -> tuple[bool, str]:
        now = time.monotonic()
        minute_cutoff = now - 60
        day_cutoff = now - 86400
        minute = [stamp for stamp in self.minute_requests[client_key] if stamp > minute_cutoff]
        daily = [stamp for stamp in self.daily_requests[client_key] if stamp > day_cutoff]
        self.minute_requests[client_key] = minute
        self.daily_requests[client_key] = daily

        if len(minute) >= self.per_minute:
            return False, "Too many AI requests. Please try again in a minute."
        if len(daily) >= self.per_day:
            return False, "Daily AI request limit reached. Please try again tomorrow."

        minute.append(now)
        daily.append(now)
        self.minute_requests[client_key] = minute
        self.daily_requests[client_key] = daily
        return True, ""
