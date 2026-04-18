from datetime import datetime, timezone

import pytest
from fastapi import HTTPException

from app.schemas.tracking import LocationUpdateCreate
from app.services.tracking_service import TrackingService


class FakeAssignmentRepository:
    def __init__(self, assignment: dict | None) -> None:
        self.assignment = assignment

    async def get_by_id(self, assignment_id: str) -> dict | None:
        return self.assignment


class FakeLocationRepository:
    def __init__(self) -> None:
        self.locations: list[dict] = []

    async def create(self, payload: dict) -> dict:
        document = {
            "id": f"loc-{len(self.locations) + 1}",
            **payload,
            "created_at": datetime.now(timezone.utc),
        }
        self.locations.append(document)
        return document

    async def get_latest_by_assignment(self, assignment_id: str) -> dict | None:
        matches = [item for item in self.locations if item["assignment_id"] == assignment_id]
        return matches[-1] if matches else None

    async def list_by_assignment(self, assignment_id: str, limit: int = 50) -> list[dict]:
        matches = [item for item in self.locations if item["assignment_id"] == assignment_id]
        return list(reversed(matches[-limit:]))


@pytest.mark.anyio
async def test_create_location_update_for_active_assignment() -> None:
    service = TrackingService(
        location_repository=FakeLocationRepository(),
        assignment_repository=FakeAssignmentRepository(
            {
                "id": "assignment-1",
                "doctor_id": "doctor-1",
                "helper_id": "helper-1",
                "assignment_status": "on_the_way",
            }
        ),
    )

    result = await service.create_location_update(
        "assignment-1",
        LocationUpdateCreate(
            provider_id="doctor-1",
            latitude=23.751,
            longitude=90.39,
            accuracy_meters=8,
        ),
    )

    assert result.assignment_id == "assignment-1"
    assert result.provider_id == "doctor-1"


@pytest.mark.anyio
async def test_create_location_update_blocks_inactive_assignment() -> None:
    service = TrackingService(
        location_repository=FakeLocationRepository(),
        assignment_repository=FakeAssignmentRepository(
            {
                "id": "assignment-1",
                "doctor_id": "doctor-1",
                "helper_id": "helper-1",
                "assignment_status": "completed",
            }
        ),
    )

    with pytest.raises(HTTPException) as exc_info:
        await service.create_location_update(
            "assignment-1",
            LocationUpdateCreate(
                provider_id="doctor-1",
                latitude=23.751,
                longitude=90.39,
            ),
        )

    assert exc_info.value.status_code == 409
