from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, SecretStr, model_validator
from app.modules.users.schemas import NurseryDetails

EMAIL_PATTERN = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"


class RegisterRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: str = Field(min_length=3, max_length=254, pattern=EMAIL_PATTERN)
    password: SecretStr = Field(min_length=8, max_length=128)
    display_name: str | None = Field(default=None, min_length=1, max_length=100)
    role: Literal["farmer", "nursery_owner"] = "farmer"
    nursery_details: NurseryDetails | None = None

    @model_validator(mode="after")
    def validate_nursery_registration(self) -> "RegisterRequest":
        if self.role == "nursery_owner" and self.nursery_details is None:
            raise ValueError("Nursery details are required for nursery registration.")
        if self.role == "farmer" and self.nursery_details is not None:
            raise ValueError("Nursery details require a nursery account.")
        if self.nursery_details and self.nursery_details.photo_file_ids:
            raise ValueError("Photos must be uploaded after registration.")
        return self


class LoginRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: str = Field(min_length=3, max_length=254, pattern=EMAIL_PATTERN)
    password: SecretStr = Field(min_length=1, max_length=128)


class PasswordResetRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: str = Field(min_length=3, max_length=254, pattern=EMAIL_PATTERN)


class RefreshRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    refresh_token: SecretStr = Field(min_length=1, max_length=4096)


class AuthTokens(BaseModel):
    uid: str
    email: str
    id_token: str
    refresh_token: str
    expires_in: int


class RefreshedTokens(BaseModel):
    uid: str
    id_token: str
    refresh_token: str
    expires_in: int


class ChangeEmailRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    new_email: str = Field(min_length=3, max_length=254, pattern=EMAIL_PATTERN)
    current_password: SecretStr = Field(min_length=1, max_length=128)


class ChangePasswordRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    current_password: SecretStr = Field(min_length=1, max_length=128)
    new_password: SecretStr = Field(min_length=8, max_length=128)
