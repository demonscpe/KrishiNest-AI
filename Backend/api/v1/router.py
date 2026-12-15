from fastapi import APIRouter

from app.modules.marketplace.router import router as marketplace_router
from app.modules.marketplace.orders import router as marketplace_orders_router
from app.modules.marketplace.plant_requests import router as plant_requests_router
from app.modules.auth.router import router as auth_router
from app.modules.files.router import router as files_router
from app.modules.health.router import router as health_router
from app.modules.users.router import router as users_router
from app.modules.nursery.router import router as nursery_router
from app.modules.plant_scan.router import router as plant_scan_router
from app.modules.quality.router import router as quality_router
from app.modules.assistant.router import router as assistant_router
from app.modules.farmer.router import router as farmer_router


def create_api_router(api_prefix: str) -> APIRouter:
    router = APIRouter()
    router.include_router(health_router)
    router.include_router(auth_router, prefix=api_prefix)
    router.include_router(files_router, prefix=api_prefix)
    router.include_router(users_router, prefix=api_prefix)
    router.include_router(nursery_router, prefix=api_prefix)
    router.include_router(marketplace_router, prefix=api_prefix)
    router.include_router(marketplace_orders_router, prefix=api_prefix)
    router.include_router(plant_requests_router, prefix=api_prefix)
    router.include_router(plant_scan_router, prefix=api_prefix)
    router.include_router(quality_router, prefix=api_prefix)
    router.include_router(assistant_router, prefix=api_prefix)
    router.include_router(farmer_router, prefix=api_prefix)
    return router
