import pytest

from app import limits


@pytest.fixture(autouse=True)
def fresh_rate_limiter(monkeypatch):
    """Counters are process-wide; keep one test's requests out of the next."""
    monkeypatch.setattr(limits, "limiter", limits.RateLimiter())
