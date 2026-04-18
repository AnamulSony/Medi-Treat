from fastapi import APIRouter, status

from app.schemas.assignment import (
    AssignmentResponse,
    AssignmentStatusUpdateRequest,
    ProviderAssignmentActionRequest,
)
from app.schemas.provider import ProviderCreate, ProviderResponse
from app.services.assignment_service import AssignmentService
from app.services.provider_service import ProviderService

router = APIRouter()
provider_service = ProviderService()
assignment_service = AssignmentService()


@router.post("", response_model=ProviderResponse, status_code=status.HTTP_201_CREATED)
async def register_provider(payload: ProviderCreate) -> ProviderResponse:
    return await provider_service.register_provider(payload)


@router.get("", response_model=list[ProviderResponse])
async def list_providers() -> list[ProviderResponse]:
    return await provider_service.list_providers()


@router.get("/{provider_id}", response_model=ProviderResponse)
async def get_provider(provider_id: str) -> ProviderResponse:
    return await provider_service.get_provider(provider_id)


@router.post("/assignments/{assignment_id}/respond", response_model=AssignmentResponse)
async def respond_to_assignment(
    assignment_id: str,
    payload: ProviderAssignmentActionRequest,
) -> AssignmentResponse:
    return await assignment_service.provider_response(assignment_id, payload)


@router.post("/assignments/{assignment_id}/status", response_model=AssignmentResponse)
async def update_assignment_status(
    assignment_id: str,
    payload: AssignmentStatusUpdateRequest,
) -> AssignmentResponse:
    return await assignment_service.update_service_status(assignment_id, payload)
