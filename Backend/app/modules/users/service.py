from datetime import datetime, timezone
from typing import Any

from app.core.errors import AppError
from app.core.roles import VALID_ROLE_IDS
from app.core.security import Principal
from app.modules.users.repository import UserRepository
from app.modules.users.schemas import UserProfileInput, UserProfilePatch
from app.modules.files.repository import FileRepository


class UserService:
    def __init__(self, repository: UserRepository | None = None) -> None:
        self.repository = repository or UserRepository()

    def get_profile(self, principal: Principal) -> dict[str, Any]:
        profile = self.repository.get_profile(principal.uid)
        if profile is None:
            raise AppError(404, "profile_not_found", "Create your profile to continue.")
        return {**profile, "email": principal.email, "email_verified": bool(principal.claims.get("email_verified", False))}

    def create_profile(
        self,
        principal: Principal,
        payload: UserProfileInput,
    ) -> tuple[dict[str, Any], bool]:
        if payload.nursery_details is not None and principal.role != "nursery_owner":
            raise AppError(403, "permission_denied", "Only nursery owners can create nursery details.")
        if payload.photo_file_id:
            self._validate_profile_photo(principal.uid, payload.photo_file_id)
        if payload.nursery_details:
            self._validate_nursery_photos(principal.uid, payload.nursery_details.photo_file_ids)
        now = datetime.now(timezone.utc).isoformat()
        role = principal.role if principal.role in VALID_ROLE_IDS else "farmer"
        profile = {
            "uid": principal.uid,
            "email": principal.email,
            "email_verified": bool(principal.claims.get("email_verified", False)),
            "role": role,
            "status": "active",
            **payload.model_dump(),
            "created_at": now,
            "updated_at": now,
        }
        return self.repository.create_profile(principal.uid, profile)

    def update_profile(
        self,
        principal: Principal,
        payload: UserProfilePatch,
    ) -> dict[str, Any]:
        if "nursery_details" in payload.model_fields_set and principal.role != "nursery_owner":
            raise AppError(403, "permission_denied", "Only nursery owners can update nursery details.")
        if payload.photo_file_id:
            self._validate_profile_photo(principal.uid, payload.photo_file_id)
        if payload.nursery_details:
            self._validate_nursery_photos(principal.uid, payload.nursery_details.photo_file_ids)
        if self.repository.get_profile(principal.uid) is None:
            raise AppError(404, "profile_not_found", "Create your profile before editing it.")
        return self.repository.update_profile(
            principal.uid,
            payload.model_dump(exclude_unset=True),
        )

    @staticmethod
    def _validate_profile_photo(uid: str, file_id: str) -> None:
        file_data = FileRepository().get_file(file_id)
        if not file_data or file_data.get("owner_uid") != uid or file_data.get("bucket") != "profile-images" or file_data.get("status") != "available" or file_data.get("content_type") not in {"image/jpeg", "image/png", "image/webp"}:
            raise AppError(422, "invalid_profile_photo", "Choose an uploaded profile image belonging to your account.")

    @staticmethod
    def _validate_nursery_photos(uid: str, photo_file_ids: list[str]) -> None:
        if not photo_file_ids:
            return
        file_repository = FileRepository()
        for file_id in photo_file_ids:
            file_data = file_repository.get_file(file_id)
            if not file_data or file_data.get("owner_uid") != uid or file_data.get("bucket") != "nursery-images" or file_data.get("status") != "available":
                raise AppError(422, "invalid_nursery_photo", "Nursery photos must be uploaded to your own account first.")
