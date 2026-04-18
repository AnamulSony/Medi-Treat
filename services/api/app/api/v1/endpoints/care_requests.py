from fastapi import APIRouter, Header, HTTPException, status

from app.core.security import decode_token
from app.schemas.auth import AuthUserResponse
from app.schemas.care_request import CareRequestCreate, CareRequestDetailResponse, CareRequestResponse
from app.services.auth_service import AuthService
from app.services.care_request_service import CareRequestService

router = APIRouter()
service = CareRequestService()
auth_service = AuthService()


def _extract_bearer_token(authorization: str | None) -> str:
    if not authorization:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authorization header is required")

    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authorization header")
    return token


async def _get_current_user(authorization: str | None) -> AuthUserResponse:
    token = _extract_bearer_token(authorization)
    decode_token(token, expected_type="access")
    return await auth_service.get_current_user(token)


@router.get("", response_model=list[CareRequestDetailResponse])
async def list_care_requests() -> list[CareRequestDetailResponse]:
    return await service.list_requests()


@router.get("/mine", response_model=list[CareRequestDetailResponse])
async def list_my_care_requests(authorization: str | None = Header(default=None)) -> list[CareRequestDetailResponse]:
    user = await _get_current_user(authorization)
    return await service.list_requests_for_patient(user.id)


@router.post("", response_model=CareRequestResponse, status_code=status.HTTP_201_CREATED)
async def create_care_request(
    payload: CareRequestCreate,
    authorization: str | None = Header(default=None),
) -> CareRequestResponse:
    user = await _get_current_user(authorization)
    return await service.create_request(
        payload,
        patient_account_id=user.id,
        patient_phone=user.phone,
        patient_name=user.full_name,
    )


@router.get("/{care_request_id}", response_model=CareRequestDetailResponse)
async def get_care_request(care_request_id: str) -> CareRequestDetailResponse:
    return await service.get_request(care_request_id)
