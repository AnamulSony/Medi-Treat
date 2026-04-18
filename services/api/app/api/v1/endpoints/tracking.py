from fastapi import APIRouter, status

from app.schemas.tracking import LocationUpdateCreate, LocationUpdateResponse
from app.services.tracking_service import TrackingService

router = APIRouter()
service = TrackingService()


@router.post(
    "/assignments/{assignment_id}/locations",
    response_model=LocationUpdateResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_location_update(
    assignment_id: str,
    payload: LocationUpdateCreate,
) -> LocationUpdateResponse:
    return await service.create_location_update(assignment_id, payload)


@router.get("/assignments/{assignment_id}/locations/latest", response_model=LocationUpdateResponse)
async def get_latest_location(assignment_id: str) -> LocationUpdateResponse:
    return await service.get_latest_location(assignment_id)


@router.get("/assignments/{assignment_id}/locations", response_model=list[LocationUpdateResponse])
async def get_location_history(assignment_id: str) -> list[LocationUpdateResponse]:
    return await service.get_location_history(assignment_id)
