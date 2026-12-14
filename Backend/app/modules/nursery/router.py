from typing import Annotated

from fastapi import APIRouter, Depends, Request

from app.core.errors import AppError
from app.core.rate_limit import api_rate_limit, limiter
from app.core.security import Principal, require_roles
from app.modules.files.repository import FileRepository
from app.modules.nursery.repository import NurseryRepository
from app.modules.nursery.schemas import BatchInput, IrrigationPlanInput, IssueInput, NurseryLayoutInput, OrderInput, SeedLotInput, SeedLotUpdate, ShedInput

router = APIRouter(prefix="/nursery", tags=["nursery management"])
owner = require_roles("nursery_owner")


def get_nursery_repository():
    return NurseryRepository()


def verify_photos(uid: str, file_ids: list[str]):
    if not file_ids:
        return
    repository = FileRepository()
    for file_id in file_ids:
        file = repository.get_file(file_id)
        if not file or file.get("owner_uid") != uid or file.get("bucket") not in {"nursery-images", "seedling-images"} or file.get("status") != "available" or file.get("content_type") not in {"image/jpeg", "image/png", "image/webp"}:
            raise AppError(422, "invalid_photo", "Upload photos to your own account before attaching them.")


@router.get("/sheds/{shed_id}/irrigation")
@limiter.limit(api_rate_limit())
def get_irrigation(request: Request, shed_id: str, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    if not shed_id.isalnum() or len(shed_id) > 80:
        raise AppError(404, "shed_not_found", "The growing space was not found.")
    return repository.get_irrigation_plan(principal.uid, shed_id)


@router.put("/sheds/{shed_id}/irrigation")
@limiter.limit(api_rate_limit())
def save_irrigation(request: Request, shed_id: str, payload: IrrigationPlanInput, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    if not shed_id.isalnum() or len(shed_id) > 80:
        raise AppError(404, "shed_not_found", "The growing space was not found.")
    return repository.save_irrigation_plan(principal.uid, shed_id, payload.model_dump(mode="json"))


@router.get("/layout")
@limiter.limit(api_rate_limit())
def get_layout(request: Request, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    return repository.get_layout(principal.uid)


@router.put("/layout")
@limiter.limit(api_rate_limit())
def save_layout(request: Request, payload: NurseryLayoutInput, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    return repository.save_layout(principal.uid, payload.model_dump(mode="json"))


@router.get("/seeds")
@limiter.limit(api_rate_limit())
def list_seed_lots(request: Request, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    return repository.list_records(principal.uid, "nursery_seed_lots")


@router.post("/seeds", status_code=201)
@limiter.limit(api_rate_limit())
def create_seed_lot(request: Request, payload: SeedLotInput, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    return repository.save_seed_lot(principal.uid, payload.model_dump(mode="json"))


@router.put("/seeds/{lot_id}")
@limiter.limit(api_rate_limit())
def update_seed_lot(request: Request, lot_id: str, payload: SeedLotUpdate, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    if not lot_id.isalnum() or len(lot_id) > 80:
        raise AppError(404, "seed_lot_not_found", "This seed lot was not found.")
    return repository.save_seed_lot(principal.uid, payload.model_dump(mode="json"), lot_id)


@router.delete("/seeds/{lot_id}")
@limiter.limit(api_rate_limit())
def delete_seed_lot(request: Request, lot_id: str, revision: int, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    if not lot_id.isalnum() or len(lot_id) > 80:
        raise AppError(404, "seed_lot_not_found", "This seed lot was not found.")
    if revision < 1:
        raise AppError(422, "invalid_revision", "A valid seed lot revision is required.")
    return repository.delete_seed_lot(principal.uid, lot_id, revision)


@router.get("/sheds")
@limiter.limit(api_rate_limit())
def list_sheds(request: Request, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    return repository.list_records(principal.uid, "nursery_sheds")


@router.post("/sheds", status_code=201)
@limiter.limit(api_rate_limit())
def create_shed(request: Request, payload: ShedInput, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    verify_photos(principal.uid, payload.photo_file_ids)
    return repository.create_shed(principal.uid, payload.model_dump())


@router.put("/sheds/{shed_id}")
@limiter.limit(api_rate_limit())
def update_shed(request: Request, shed_id: str, payload: ShedInput, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    if not shed_id.isalnum() or len(shed_id) > 80:
        raise AppError(404, "shed_not_found", "This shed was not found.")
    verify_photos(principal.uid, payload.photo_file_ids)
    return repository.update_shed(principal.uid, shed_id, payload.model_dump())


@router.get("/batches")
@limiter.limit(api_rate_limit())
def list_batches(request: Request, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    return repository.list_records(principal.uid, "nursery_batches")


@router.delete("/sheds/{shed_id}")
@limiter.limit(api_rate_limit())
def delete_shed(request: Request, shed_id: str, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)], delete_batches: bool = False, expected_batch_ids: str = ""):
    if not shed_id.isalnum() or len(shed_id) > 80:
        raise AppError(404, "shed_not_found", "This growing space was not found.")
    batch_ids = expected_batch_ids.split(",") if expected_batch_ids else []
    if len(batch_ids) > 400 or any(not item.isalnum() or len(item) > 80 for item in batch_ids):
        raise AppError(422, "invalid_batch_ids", "Invalid batch list.")
    return repository.delete_shed(principal.uid, shed_id, delete_batches=delete_batches, expected_batch_ids=batch_ids)


@router.delete("/batches/{batch_id}")
@limiter.limit(api_rate_limit())
def delete_batch(request: Request, batch_id: str, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    if not batch_id.isalnum() or len(batch_id) > 80:
        raise AppError(404, "batch_not_found", "This batch was not found.")
    return repository.delete_batch(principal.uid, batch_id)


@router.post("/batches", status_code=201)
@limiter.limit(api_rate_limit())
def create_batch(request: Request, payload: BatchInput, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    verify_photos(principal.uid, payload.photo_file_ids)
    return repository.save_batch(principal.uid, None, payload.model_dump(mode="json"), creating=True)


@router.put("/batches/{batch_id}")
@limiter.limit(api_rate_limit())
def update_batch(request: Request, batch_id: str, payload: BatchInput, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    if not batch_id.isalnum() or len(batch_id) > 80:
        raise AppError(404, "batch_not_found", "This batch was not found.")
    verify_photos(principal.uid, payload.photo_file_ids)
    return repository.save_batch(principal.uid, batch_id, payload.model_dump(mode="json"))


@router.get("/batches/{batch_id}/history")
@limiter.limit(api_rate_limit())
def batch_history(request: Request, batch_id: str, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    if not batch_id.isalnum() or len(batch_id) > 80:
        raise AppError(404, "batch_not_found", "This batch was not found.")
    return repository.history(principal.uid, batch_id)


@router.get("/orders")
@limiter.limit(api_rate_limit())
def list_orders(request: Request, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    return repository.list_records(principal.uid, "nursery_orders")


@router.post("/orders", status_code=201)
@limiter.limit(api_rate_limit())
def create_order(request: Request, payload: OrderInput, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    return repository.create_order(principal.uid, payload.model_dump())


@router.post("/orders/{order_id}/fulfill")
@limiter.limit(api_rate_limit())
def fulfill_order(request: Request, order_id: str, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    if not order_id.isalnum() or len(order_id) > 80:
        raise AppError(404, "order_not_found", "This order was not found.")
    return repository.fulfill_order(principal.uid, order_id)


@router.get("/issues")
@limiter.limit(api_rate_limit())
def list_issues(request: Request, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    return repository.list_records(principal.uid, "nursery_issues")


@router.post("/issues", status_code=201)
@limiter.limit(api_rate_limit())
def create_issue(request: Request, payload: IssueInput, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    return repository.save_issue(principal.uid, payload.model_dump())


@router.put("/issues/{issue_id}")
@limiter.limit(api_rate_limit())
def update_issue(request: Request, issue_id: str, payload: IssueInput, principal: Annotated[Principal, Depends(owner)], repository: Annotated[NurseryRepository, Depends(get_nursery_repository)]):
    if not issue_id.isalnum() or len(issue_id) > 80:
        raise AppError(404, "issue_not_found", "This issue was not found.")
    return repository.save_issue(principal.uid, payload.model_dump(), issue_id)
