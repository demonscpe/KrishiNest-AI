from hashlib import sha256
from typing import Annotated

from fastapi import APIRouter, Depends, Request
from google.api_core.exceptions import GoogleAPICallError
from pydantic import BaseModel, ConfigDict, Field

from app.core.errors import AppError
from app.core.firebase import ensure_database_writes_enabled, get_firestore_client
from app.core.rate_limit import api_rate_limit, limiter
from app.core.security import Principal, require_roles

router = APIRouter(prefix="/marketplace", tags=["marketplace"])
owner = require_roles("nursery_owner")


class ListingInput(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    batch_id: str = Field(pattern=r"^[a-zA-Z0-9]+$", max_length=80)
    price_per_plant: float = Field(gt=0, le=1000000)
    price_per_tray: float | None = Field(default=None, gt=0, le=100000000)
    minimum_plants: int = Field(default=1, gt=0, le=10000000)
    contact: str = Field(min_length=1, max_length=150)
    published: bool = True


def listing_id(uid, batch_id):
    return sha256(f"{uid}:{batch_id}".encode()).hexdigest()


def public_listing(db, snapshot):
    listing = snapshot.to_dict()
    batch_snapshot = db.collection("users").document(listing["owner_uid"]).collection("nursery_batches").document(listing["batch_id"]).get()
    if not batch_snapshot.exists:
        return None
    batch = batch_snapshot.to_dict()
    if not listing.get("published") or batch.get("status") != "active" or batch.get("is_sample") or not batch.get("plant_count"):
        return None
    shed_snapshot = db.collection("users").document(listing["owner_uid"]).collection("nursery_sheds").document(batch["shed_id"]).get()
    shed = shed_snapshot.to_dict() if shed_snapshot.exists else {}
    owner_snapshot = db.collection("users").document(listing["owner_uid"]).get()
    owner_profile = owner_snapshot.to_dict() if owner_snapshot.exists else {}
    nursery_name = (owner_profile.get("nursery_details") or {}).get("nursery_name", "")
    # Share only the information the owner chose to publish and relevant batch fields.
    return {"id": snapshot.id, "batch_id": listing["batch_id"], "nursery_name": nursery_name, "crop": batch.get("crop"), "variety": batch.get("variety"), "sowing_date": batch.get("sowing_date"), "expected_ready_date": batch.get("expected_ready_date"), "growth_stage": batch.get("growth_stage"), "plant_count": batch.get("plant_count"), "plants_per_tray": batch.get("plants_per_tray"), "section": batch.get("section"), "space": shed.get("name", ""), "price_per_plant": listing["price_per_plant"], "price_per_tray": listing.get("price_per_tray"), "minimum_plants": listing["minimum_plants"], "contact": listing["contact"]}


@router.get("/listings")
@limiter.limit(api_rate_limit())
def catalog(request: Request):
    try:
        db = get_firestore_client()
        result = []
        for snapshot in db.collection("marketplace_listings").where("published", "==", True).stream():
            item = public_listing(db, snapshot)
            if item:
                result.append(item)
        return result
    except GoogleAPICallError as exc:
        raise AppError(503, "database_unavailable", "Marketplace listings are unavailable.") from exc


@router.get("/nurseries")
@limiter.limit(api_rate_limit())
def nursery_directory(request: Request):
    try:
        db = get_firestore_client()
        nurseries = {}
        profiles = {}
        for snapshot in db.collection("marketplace_listings").where("published", "==", True).stream():
            listing = snapshot.to_dict()
            item = public_listing(db, snapshot)
            if not item:
                continue
            owner_uid = listing.get("owner_uid")
            if not owner_uid:
                continue
            if owner_uid not in profiles:
                profile_snapshot = db.collection("users").document(owner_uid).get()
                profiles[owner_uid] = profile_snapshot.to_dict() if profile_snapshot.exists else None
            profile = profiles[owner_uid]
            details = profile.get("nursery_details") if profile and profile.get("role") == "nursery_owner" and profile.get("status") == "active" else None
            if not isinstance(details, dict) or not details.get("nursery_name"):
                continue
            key = sha256(owner_uid.encode()).hexdigest()
            if key not in nurseries:
                location_parts = [details.get("village_town"), details.get("district"), details.get("state")]
                location = list(dict.fromkeys(part.strip() for part in location_parts if isinstance(part, str) and part.strip()))
                nurseries[key] = {
                    "id": key,
                    "name": details["nursery_name"],
                    "location": ", ".join(location),
                    "state": details.get("state", ""),
                    "categories": details.get("categories", []),
                    "specialties": details.get("specialties", ""),
                    "facilities": details.get("facilities", ""),
                    "nursery_type": details.get("nursery_type", ""),
                    "years_in_operation": details.get("years_in_operation"),
                    "production_capacity": details.get("production_capacity"),
                    "capacity_period": details.get("capacity_period"),
                    "delivery_available": bool(details.get("delivery_available")),
                    "listing_count": 0,
                    "listed_plant_count": 0,
                    "listed_crops": set(),
                }
            nursery = nurseries[key]
            nursery["listing_count"] += 1
            nursery["listed_plant_count"] += item.get("plant_count", 0)
            if item.get("crop"):
                nursery["listed_crops"].add(item["crop"])
        return [
            {**nursery, "listed_crops": sorted(nursery["listed_crops"])}
            for nursery in sorted(nurseries.values(), key=lambda entry: entry["name"].casefold())
        ]
    except GoogleAPICallError as exc:
        raise AppError(503, "database_unavailable", "The nursery directory is unavailable.") from exc


@router.get("/my-listings")
@limiter.limit(api_rate_limit())
def my_listings(request: Request, principal: Annotated[Principal, Depends(owner)]):
    try:
        db = get_firestore_client()
        return [{**s.to_dict(), "id": s.id} for s in db.collection("marketplace_listings").where("owner_uid", "==", principal.uid).stream()]
    except GoogleAPICallError as exc:
        raise AppError(503, "database_unavailable", "Your listings are unavailable.") from exc


@router.put("/my-listings")
@limiter.limit(api_rate_limit())
def save_listing(request: Request, payload: ListingInput, principal: Annotated[Principal, Depends(owner)]):
    ensure_database_writes_enabled()
    try:
        db = get_firestore_client()
        batch = db.collection("users").document(principal.uid).collection("nursery_batches").document(payload.batch_id).get()
        if not batch.exists or batch.to_dict().get("is_sample") or batch.to_dict().get("status") != "active":
            raise AppError(422, "invalid_batch", "Choose an active, non-sample batch belonging to your nursery.")
        if payload.price_per_tray and not batch.to_dict().get("plants_per_tray"):
            raise AppError(422, "missing_tray_size", "Record the plants per tray on this batch first.")
        data = {**payload.model_dump(), "contact": payload.contact.strip(), "owner_uid": principal.uid}
        if not data["contact"]:
            raise AppError(422, "invalid_contact", "Enter contact details for farmers.")
        ref = db.collection("marketplace_listings").document(listing_id(principal.uid, payload.batch_id))
        ref.set(data)
        return {**data, "id": ref.id}
    except GoogleAPICallError as exc:
        raise AppError(503, "database_unavailable", "The listing could not be saved.") from exc


class ListingVisibility(BaseModel):
    model_config = ConfigDict(extra="forbid")
    published: bool


@router.patch("/my-listings/{batch_id}")
@limiter.limit(api_rate_limit())
def update_visibility(request: Request, batch_id: str, payload: ListingVisibility, principal: Annotated[Principal, Depends(owner)]):
    if not batch_id.isalnum() or len(batch_id) > 80:
        raise AppError(404, "listing_not_found", "The listing was not found.")
    ensure_database_writes_enabled()
    try:
        db = get_firestore_client()
        ref = db.collection("marketplace_listings").document(listing_id(principal.uid, batch_id))
        snapshot = ref.get()
        if not snapshot.exists or snapshot.to_dict().get("owner_uid") != principal.uid:
            raise AppError(404, "listing_not_found", "The listing was not found.")
        if payload.published:
            batch = db.collection("users").document(principal.uid).collection("nursery_batches").document(batch_id).get()
            if not batch.exists or batch.to_dict().get("status") != "active" or batch.to_dict().get("is_sample"):
                raise AppError(422, "invalid_batch", "Only active, non-sample batches can be published.")
        ref.update({"published": payload.published})
        return {"published": payload.published}
    except GoogleAPICallError as exc:
        raise AppError(503, "database_unavailable", "The listing visibility could not be changed.") from exc


@router.delete("/my-listings/{batch_id}", status_code=204)
@limiter.limit(api_rate_limit())
def delete_listing(request: Request, batch_id: str, principal: Annotated[Principal, Depends(owner)]):
    if not batch_id.isalnum() or len(batch_id) > 80:
        raise AppError(404, "listing_not_found", "The listing was not found.")
    ensure_database_writes_enabled()
    try:
        db = get_firestore_client()
        ref = db.collection("marketplace_listings").document(listing_id(principal.uid, batch_id))
        snapshot = ref.get()
        if not snapshot.exists or snapshot.to_dict().get("owner_uid") != principal.uid:
            raise AppError(404, "listing_not_found", "The listing was not found.")
        ref.delete()
    except GoogleAPICallError as exc:
        raise AppError(503, "database_unavailable", "The listing could not be removed.") from exc
