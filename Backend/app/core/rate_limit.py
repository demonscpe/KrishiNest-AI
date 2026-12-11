from fastapi import Request
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.core.config import get_settings

limiter = Limiter(key_func=get_remote_address)


def api_rate_limit() -> str:
    return f"{get_settings().rate_limit_per_minute}/minute"


def client_address(request: Request) -> str:
    return get_remote_address(request)
