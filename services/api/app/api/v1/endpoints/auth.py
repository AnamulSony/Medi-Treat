from fastapi import APIRouter, Header, HTTPException, status

from app.schemas.auth import (
    AdminSignInRequest,
    AdminSignUpRequest,
    AuthUserResponse,
    PatientSignInRequest,
    PatientSignUpRequest,
    TokenResponse,
)
from app.services.auth_service import AuthService

router = APIRouter()
service = AuthService()


def _extract_bearer_token(authorization: str | None) -> str:
    if not authorization:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authorization header is required")

    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authorization header")
    return token


@router.post("/admin/sign-in", response_model=TokenResponse, status_code=status.HTTP_200_OK)
async def sign_in_admin(payload: AdminSignInRequest) -> TokenResponse:
    return await service.sign_in_admin(payload)


@router.post("/admin/sign-up", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def sign_up_admin(payload: AdminSignUpRequest) -> TokenResponse:
    return await service.sign_up_admin(payload)


@router.post("/patient/sign-in", response_model=TokenResponse, status_code=status.HTTP_200_OK)
async def sign_in_patient(payload: PatientSignInRequest) -> TokenResponse:
    return await service.sign_in_patient(payload)


@router.post("/patient/sign-up", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def sign_up_patient(payload: PatientSignUpRequest) -> TokenResponse:
    return await service.sign_up_patient(payload)


@router.post("/login", response_model=TokenResponse, status_code=status.HTTP_200_OK)
async def login(payload: AdminSignInRequest) -> TokenResponse:
    return await service.sign_in_admin(payload)


@router.get("/me", response_model=AuthUserResponse, status_code=status.HTTP_200_OK)
async def get_current_user(authorization: str | None = Header(default=None)) -> AuthUserResponse:
    token = _extract_bearer_token(authorization)
    return await service.get_current_user(token)
