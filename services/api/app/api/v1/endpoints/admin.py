from fastapi import APIRouter

from app.schemas.admin import (
    AdminCareRequestUpdateRequest,
    AdminCreateRequest,
    AdminUserUpdateRequest,
    ReviewActionRequest,
    ReviewActionResponse,
    ReviewQueueItem,
    RoleUpdateRequest,
)
from app.schemas.assignment import AssignmentCreate, AssignmentResponse
from app.schemas.assignment import AssignmentAdminUpdateRequest
from app.schemas.auth import AuthUserResponse
from app.schemas.care_request import CareRequestDetailResponse
from app.schemas.homepage import HomepageMediaResponse, HomepageMediaUpdateRequest
from app.services.admin_account_service import AdminAccountService
from app.services.admin_review_service import AdminReviewService
from app.services.assignment_service import AssignmentService
from app.services.care_request_service import CareRequestService
from app.services.homepage_service import HomepageService

router = APIRouter()
service = AdminReviewService()
assignment_service = AssignmentService()
account_service = AdminAccountService()
care_request_service = CareRequestService()
homepage_service = HomepageService()


@router.get("/review-queue", response_model=list[ReviewQueueItem])
async def get_review_queue() -> list[ReviewQueueItem]:
    return await service.get_review_queue()


@router.post("/review", response_model=ReviewActionResponse)
async def review_care_request(payload: ReviewActionRequest) -> ReviewActionResponse:
    return await service.review_request(payload)


@router.post("/assignments", response_model=AssignmentResponse)
async def create_assignment(payload: AssignmentCreate) -> AssignmentResponse:
    return await assignment_service.create_assignment(payload)


@router.patch("/assignments/{assignment_id}", response_model=AssignmentResponse)
async def update_assignment(assignment_id: str, payload: AssignmentAdminUpdateRequest) -> AssignmentResponse:
    return await assignment_service.update_assignment(assignment_id, payload)


@router.get("/users", response_model=list[AuthUserResponse])
async def get_users() -> list[AuthUserResponse]:
    return await account_service.list_users()


@router.post("/users/admin", response_model=AuthUserResponse)
async def create_admin_user(payload: AdminCreateRequest) -> AuthUserResponse:
    return await account_service.create_admin(payload)


@router.patch("/users/{user_id}/role", response_model=AuthUserResponse)
async def update_user_role(user_id: str, payload: RoleUpdateRequest) -> AuthUserResponse:
    return await account_service.update_user_role(user_id, payload)


@router.patch("/users/{user_id}", response_model=AuthUserResponse)
async def update_user(user_id: str, payload: AdminUserUpdateRequest) -> AuthUserResponse:
    return await account_service.update_user(user_id, payload)


@router.delete("/users/{user_id}", status_code=204)
async def delete_user(user_id: str) -> None:
    await account_service.delete_user(user_id)


@router.patch("/care-requests/{care_request_id}", response_model=CareRequestDetailResponse)
async def update_care_request(
    care_request_id: str,
    payload: AdminCareRequestUpdateRequest,
) -> CareRequestDetailResponse:
    return await care_request_service.update_request(care_request_id, payload)


@router.delete("/care-requests/{care_request_id}", status_code=204)
async def delete_care_request(care_request_id: str) -> None:
    await care_request_service.delete_request(care_request_id)


@router.get("/homepage-media", response_model=HomepageMediaResponse)
async def get_homepage_media() -> HomepageMediaResponse:
    return await homepage_service.get_homepage_media()


@router.patch("/homepage-media", response_model=HomepageMediaResponse)
async def update_homepage_media(payload: HomepageMediaUpdateRequest) -> HomepageMediaResponse:
    return await homepage_service.update_homepage_media(payload)
