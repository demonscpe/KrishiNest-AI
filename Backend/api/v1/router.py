from fastapi import APIRouter

from app.modules.auth.router import router as auth_router
from app.modules.files.router import router as files_router
from app.modules.health.router import router as health_router
from app.modules.users.router import router as users_router


def create_api_router(api_prefix: str) -> APIRouter:
    router = APIRouter()
    router.include_router(health_router)
    router.include_router(auth_router, prefix=api_prefix)
    router.include_router(files_router, prefix=api_prefix)
    router.include_router(users_router, prefix=api_prefix)
    return router
