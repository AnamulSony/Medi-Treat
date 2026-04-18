from fastapi import HTTPException, status

from app.repositories.assignment_repository import AssignmentRepository
from app.repositories.location_update_repository import LocationUpdateRepository
from app.schemas.tracking import LocationUpdateCreate, LocationUpdateResponse


class TrackingService:
    active_statuses = {"accepted", "on_the_way", "arrived", "in_service"}

    def __init__(
        self,
        location_repository: LocationUpdateRepository | None = None,
        assignment_repository: AssignmentRepository | None = None,
    ) -> None:
        self.location_repository = location_repository or LocationUpdateRepository()
        self.assignment_repository = assignment_repository or AssignmentRepository()

    async def create_location_update(
        self,
        assignment_id: str,
        payload: LocationUpdateCreate,
    ) -> LocationUpdateResponse:
        assignment = await self.assignment_repository.get_by_id(assignment_id)
        if assignment is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignment not found")
        if assignment["assignment_status"] not in self.active_statuses:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Location updates are only allowed for active assignments",
            )
        if payload.provider_id not in {assignment["doctor_id"], assignment["helper_id"]}:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Provider is not part of this assignment",
            )

        document = await self.location_repository.create(
            {
                "assignment_id": assignment_id,
                "provider_id": payload.provider_id,
                "latitude": payload.latitude,
                "longitude": payload.longitude,
                "accuracy_meters": payload.accuracy_meters,
            }
        )
        return LocationUpdateResponse.model_validate(document)

    async def get_latest_location(self, assignment_id: str) -> LocationUpdateResponse:
        document = await self.location_repository.get_latest_by_assignment(assignment_id)
        if document is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Location not found")
        return LocationUpdateResponse.model_validate(document)

    async def get_location_history(self, assignment_id: str) -> list[LocationUpdateResponse]:
        documents = await self.location_repository.list_by_assignment(assignment_id)
        return [LocationUpdateResponse.model_validate(document) for document in documents]
