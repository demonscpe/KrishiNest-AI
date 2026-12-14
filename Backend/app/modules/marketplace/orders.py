from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from typing import Annotated, Literal
from uuid import uuid4

from fastapi import APIRouter, Depends, Request
from google.api_core.exceptions import GoogleAPICallError
from google.cloud import firestore
from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.errors import AppError
from app.core.firebase import ensure_database_writes_enabled, get_firestore_client
from app.core.rate_limit import api_rate_limit, limiter
from app.core.security import Principal, get_current_user, require_roles

router = APIRouter(prefix="/marketplace/orders", tags=["marketplace orders"])
farmer = require_roles("farmer")
owner = require_roles("nursery_owner")


def now():
    return datetime.now(timezone.utc).isoformat()


class OrderRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    request_id: str = Field(pattern=r"^[a-f0-9]{32}$")
    listing_id: str = Field(pattern=r"^[a-f0-9]{64}$")
    quantity: int = Field(gt=0, le=10000000)
    unit: Literal["plant", "tray"]
    expected_unit_price: float = Field(gt=0, le=100000000, allow_inf_nan=False)
    farmer_name: str = Field(min_length=1, max_length=120)
    phone: str = Field(min_length=5, max_length=40)
    fulfilment: Literal["pickup", "delivery"]
    address: str = Field(default="", max_length=500)
    notes: str = Field(default="", max_length=500)

    @field_validator("address")
    @classmethod
    def address_is_text(cls, value):
        return value.strip()


class StatusChange(BaseModel):
    model_config = ConfigDict(extra="forbid")
    status: Literal["confirmed", "ready", "delivered", "cancelled", "rejected"]


@router.post("", status_code=201)
@limiter.limit(api_rate_limit())
def request_order(request: Request, payload: OrderRequest, principal: Annotated[Principal, Depends(farmer)]):
    if payload.fulfilment == "delivery" and not payload.address:
        raise AppError(422, "address_required", "Enter a delivery address.")
    ensure_database_writes_enabled()
    db = get_firestore_client()
    order_ref = db.collection("marketplace_orders").document(payload.request_id)
    listing_ref = db.collection("marketplace_listings").document(payload.listing_id)

    @firestore.transactional
    def create(transaction):
        existing = order_ref.get(transaction=transaction)
        if existing.exists:
            order = existing.to_dict()
            if order.get("farmer_uid") != principal.uid:
                raise AppError(409, "request_conflict", "This request ID is already in use.")
            original = {"listing_id": payload.listing_id, "quantity": payload.quantity, "unit": payload.unit,
                        "unit_price": payload.expected_unit_price, "farmer_name": payload.farmer_name,
                        "phone": payload.phone, "fulfilment": payload.fulfilment,
                        "address": payload.address, "notes": payload.notes}
            if any(order.get(key, "") != value for key, value in original.items()):
                raise AppError(409, "request_conflict", "This request was already submitted with different details. Start a new request.")
            return {**order, "id": order_ref.id}
        snapshot = listing_ref.get(transaction=transaction)
        if not snapshot.exists or not snapshot.to_dict().get("published"):
            raise AppError(409, "listing_unavailable", "This listing is no longer available.")
        listing = snapshot.to_dict()
        owner_snapshot = db.collection("users").document(listing["owner_uid"]).get(transaction=transaction)
        owner_profile = owner_snapshot.to_dict() if owner_snapshot.exists else {}
        nursery_name = (owner_profile.get("nursery_details") or {}).get("nursery_name", "")
        batch_ref = db.collection("users").document(listing["owner_uid"]).collection("nursery_batches").document(listing["batch_id"])
        batch_snapshot = batch_ref.get(transaction=transaction)
        if not batch_snapshot.exists:
            raise AppError(409, "batch_unavailable", "This batch is no longer available.")
        batch = batch_snapshot.to_dict()
        if batch.get("status") != "active" or batch.get("is_sample"):
            raise AppError(409, "batch_unavailable", "This batch is no longer available.")
        tray_size = batch.get("plants_per_tray")
        if payload.unit == "tray" and (not tray_size or not listing.get("price_per_tray")):
            raise AppError(409, "tray_unavailable", "Tray pricing is no longer available.")
        plants = payload.quantity * (tray_size if payload.unit == "tray" else 1)
        if plants < listing.get("minimum_plants", 1):
            raise AppError(422, "minimum_order", "The quantity is below the minimum order.")
        if plants > batch.get("plant_count", 0):
            raise AppError(409, "insufficient_stock", "The recorded batch count is below this request.")
        price = listing["price_per_tray"] if payload.unit == "tray" else listing["price_per_plant"]
        if Decimal(str(price)) != Decimal(str(payload.expected_unit_price)):
            raise AppError(409, "price_changed", "The listing price changed. Reload the marketplace and review the new price before requesting.")
        total = (Decimal(str(price)) * payload.quantity).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        timestamp = now()
        record = {"owner_uid": listing["owner_uid"], "farmer_uid": principal.uid, "listing_id": payload.listing_id, "batch_id": listing["batch_id"], "nursery_name": nursery_name, "crop": batch.get("crop", ""), "variety": batch.get("variety", ""), "quantity": payload.quantity, "unit": payload.unit, "plants": plants, "unit_price": float(price), "subtotal": float(total), "farmer_name": payload.farmer_name, "phone": payload.phone, "fulfilment": payload.fulfilment, "address": payload.address, "notes": payload.notes, "nursery_contact": listing.get("contact", ""), "status": "requested", "created_at": timestamp, "updated_at": timestamp}
        transaction.set(order_ref, record)
        return {**record, "id": order_ref.id}
    try:
        return create(db.transaction())
    except GoogleAPICallError as exc:
        raise AppError(503, "database_unavailable", "The order request could not be saved.") from exc


@router.get("")
@limiter.limit(api_rate_limit())
def list_orders(request: Request, principal: Annotated[Principal, Depends(get_current_user)]):
    if principal.role not in {"farmer", "nursery_owner"}:
        raise AppError(403, "permission_denied", "Your role cannot access marketplace orders.")
    try:
        db = get_firestore_client()
        field = "owner_uid" if principal.role == "nursery_owner" else "farmer_uid"
        records = [{**s.to_dict(), "id": s.id} for s in db.collection("marketplace_orders").where(field, "==", principal.uid).stream()]
        return sorted(records, key=lambda x: x.get("created_at", ""), reverse=True)
    except GoogleAPICallError as exc:
        raise AppError(503, "database_unavailable", "Marketplace orders could not be loaded.") from exc


@router.patch("/{order_id}")
@limiter.limit(api_rate_limit())
def update_order(request: Request, order_id: str, payload: StatusChange, principal: Annotated[Principal, Depends(get_current_user)]):
    if len(order_id) != 32 or any(c not in "0123456789abcdef" for c in order_id):
        raise AppError(404, "order_not_found", "Order not found.")
    ensure_database_writes_enabled()
    db = get_firestore_client()
    ref = db.collection("marketplace_orders").document(order_id)

    @firestore.transactional
    def change(transaction):
        snapshot = ref.get(transaction=transaction)
        if not snapshot.exists:
            raise AppError(404, "order_not_found", "Order not found.")
        order = snapshot.to_dict()
        is_owner = principal.role == "nursery_owner" and order.get("owner_uid") == principal.uid
        is_farmer = principal.role == "farmer" and order.get("farmer_uid") == principal.uid
        if not is_owner and not is_farmer:
            raise AppError(404, "order_not_found", "Order not found.")
        old, new = order["status"], payload.status
        if old == new:
            if is_owner or (is_farmer and new == "cancelled"):
                return {**order, "id": order_id}
            raise AppError(409, "invalid_order_status", "This status change is not allowed.")
        allowed = {"requested": {"confirmed", "rejected"}, "confirmed": {"ready", "cancelled"}, "ready": {"delivered", "cancelled"}}
        if not ((is_owner and new in allowed.get(old, set())) or (is_farmer and old == "requested" and new == "cancelled")):
            raise AppError(409, "invalid_order_status", "This status change is not allowed.")
        timestamp = now()
        if new == "confirmed":
            batch_ref = db.collection("users").document(order["owner_uid"]).collection("nursery_batches").document(order["batch_id"])
            batch_snapshot = batch_ref.get(transaction=transaction)
            batch = batch_snapshot.to_dict() if batch_snapshot.exists else None
            if not batch or batch.get("status") != "active" or batch.get("is_sample") or batch.get("plant_count", 0) < order["plants"]:
                raise AppError(409, "insufficient_stock", "This batch no longer has enough active plants to confirm the request.")
        if new == "delivered":
            batch_ref = db.collection("users").document(order["owner_uid"]).collection("nursery_batches").document(order["batch_id"])
            batch_snapshot = batch_ref.get(transaction=transaction)
            if not batch_snapshot.exists:
                raise AppError(409, "batch_unavailable", "The order batch no longer exists.")
            batch = batch_snapshot.to_dict()
            shed_ref = db.collection("users").document(order["owner_uid"]).collection("nursery_sheds").document(batch["shed_id"])
            shed_snapshot = shed_ref.get(transaction=transaction)
            if not shed_snapshot.exists or batch.get("status") != "active" or batch.get("plant_count", 0) < order["plants"] or shed_snapshot.to_dict().get("occupied", 0) < order["plants"]:
                raise AppError(409, "insufficient_stock", "The active batch or growing space does not have enough recorded plants. Update the batch before completing this order.")
            updated_batch = {**batch, "plant_count": batch["plant_count"] - order["plants"], "updated_at": timestamp}
            transaction.set(batch_ref, updated_batch)
            transaction.update(shed_ref, {"occupied": shed_snapshot.to_dict()["occupied"] - order["plants"], "updated_at": timestamp})
            transaction.set(batch_ref.collection("history").document(uuid4().hex), {"previous": batch, "current": updated_batch, "changed_at": timestamp, "actor_uid": principal.uid, "marketplace_order_id": order_id})
        transaction.update(ref, {"status": new, "updated_at": timestamp})
        return {**order, "status": new, "updated_at": timestamp, "id": order_id}
    try:
        return change(db.transaction())
    except GoogleAPICallError as exc:
        raise AppError(503, "database_unavailable", "The order could not be updated.") from exc
