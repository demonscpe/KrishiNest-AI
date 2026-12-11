from typing import Annotated

from fastapi import APIRouter, Depends, Request

from app.core.rate_limit import api_rate_limit, limiter
from app.core.security import Principal, get_current_user
from app.modules.auth.schemas import (
    AuthTokens,
    LoginRequest,
    PasswordResetRequest,
    RegisterRequest,
    RefreshRequest,
    RefreshedTokens,
)
from app.modules.auth.service import FirebaseAuthService

router = APIRouter(prefix="/auth", tags=["authentication"])


def get_auth_service() -> FirebaseAuthService:
    return FirebaseAuthService()


@router.get("/me")
@limiter.limit(api_rate_limit())
def read_current_user(
    request: Request,
    principal: Annotated[Principal, Depends(get_current_user)],
) -> dict[str, str | None]:
    return {
        "uid": principal.uid,
        "email": principal.email,
        "role": principal.role,
    }


@router.post("/register", response_model=AuthTokens, status_code=201)
@limiter.limit("5/minute")
async def register(
    request: Request,
    payload: RegisterRequest,
    service: Annotated[FirebaseAuthService, Depends(get_auth_service)],
) -> AuthTokens:
    return await service.register(payload)


@router.post("/login", response_model=AuthTokens)
@limiter.limit("10/minute")
async def login(
    request: Request,
    payload: LoginRequest,
    service: Annotated[FirebaseAuthService, Depends(get_auth_service)],
) -> AuthTokens:
    return await service.login(payload)


@router.post("/password-reset")
@limiter.limit("3/minute")
async def password_reset(
    request: Request,
    payload: PasswordResetRequest,
    service: Annotated[FirebaseAuthService, Depends(get_auth_service)],
) -> dict[str, str]:
    await service.send_password_reset(payload)
    return {"message": "If that account exists, a password reset email has been sent."}


@router.post("/refresh", response_model=RefreshedTokens)
@limiter.limit("30/minute")
async def refresh(
    request: Request,
    payload: RefreshRequest,
    service: Annotated[FirebaseAuthService, Depends(get_auth_service)],
) -> RefreshedTokens:
    return await service.refresh(payload)
