from datetime import datetime, timezone

import pytest
from fastapi import HTTPException

from app.schemas.assignment import (
    AssignmentCreate,
    AssignmentStatusUpdateRequest,
    ProviderAssignmentActionRequest,
)
from app.services.assignment_service import AssignmentService


class FakeAssignmentRepository:
    def __init__(self, assignment: dict | None = None) -> None:
        self.assignment = assignment
        self.created_payload: dict | None = None
        self.updated_payload: dict | None = None
        self.status_updates: list[dict] = []

    async def create(self, payload: dict) -> dict:
        now = datetime.now(timezone.utc)
        self.created_payload = payload
        self.assignment = {
            "id": "assignment-1",
            "care_request_id": payload["care_request_id"],
            "doctor_id": payload["doctor_id"],
            "helper_id": payload["helper_id"],
            "doctor_status": "pending",
            "helper_status": "pending",
            "assignment_status": "assigned",
            "admin_note": payload.get("admin_note"),
            "created_at": now,
            "updated_at": now,
        }
        return self.assignment

    async def get_by_id(self, assignment_id: str) -> dict | None:
        return self.assignment

    async def update_provider_response(
        self,
        assignment_id: str,
        *,
        doctor_status: str,
        helper_status: str,
        assignment_status: str,
        doctor_rejection_reason: str | None,
        helper_rejection_reason: str | None,
    ) -> dict | None:
        if self.assignment is None:
            return None
        now = datetime.now(timezone.utc)
        self.updated_payload = {
            "doctor_status": doctor_status,
            "helper_status": helper_status,
            "assignment_status": assignment_status,
            "doctor_rejection_reason": doctor_rejection_reason,
            "helper_rejection_reason": helper_rejection_reason,
        }
        self.assignment = {
            **self.assignment,
            **self.updated_payload,
            "updated_at": now,
        }
        return self.assignment

    async def update_assignment_status(
        self,
        assignment_id: str,
        *,
        assignment_status: str,
        updated_by: str,
        note: str | None,
    ) -> dict | None:
        if self.assignment is None:
            return None
        now = datetime.now(timezone.utc)
        self.status_updates.append(
            {
                "assignment_status": assignment_status,
                "updated_by": updated_by,
                "note": note,
            }
        )
        self.assignment = {
            **self.assignment,
            "assignment_status": assignment_status,
            "updated_at": now,
        }
        return self.assignment


class FakeCareRequestRepository:
    def __init__(self, care_request: dict) -> None:
        self.care_request = care_request
        self.updated_statuses: list[tuple[str, str]] = []

    async def get_by_id(self, care_request_id: str) -> dict | None:
        return self.care_request

    async def update_status(self, care_request_id: str, status: str) -> dict:
        self.updated_statuses.append((care_request_id, status))
        self.care_request = {**self.care_request, "status": status}
        return self.care_request


class FakeProviderRepository:
    def __init__(self, providers: dict[str, dict]) -> None:
        self.providers = providers

    async def get_by_id(self, provider_id: str) -> dict | None:
        return self.providers.get(provider_id)


@pytest.mark.anyio
async def test_create_assignment_assigns_approved_request() -> None:
    care_request_repository = FakeCareRequestRepository({"id": "care-1", "status": "approved"})
    provider_repository = FakeProviderRepository(
        {
            "doctor-1": {"id": "doctor-1", "role": "doctor"},
            "helper-1": {"id": "helper-1", "role": "helper"},
        }
    )
    assignment_repository = FakeAssignmentRepository()
    service = AssignmentService(
        assignment_repository=assignment_repository,
        care_request_repository=care_request_repository,
        provider_repository=provider_repository,
    )

    result = await service.create_assignment(
        AssignmentCreate(
            care_request_id="care-1",
            doctor_id="doctor-1",
            helper_id="helper-1",
            admin_note="Priority case",
        )
    )

    assert result.assignment_status == "assigned"
    assert care_request_repository.updated_statuses == [("care-1", "assigned")]


@pytest.mark.anyio
async def test_provider_response_accepts_assignment_when_both_accept() -> None:
    care_request_repository = FakeCareRequestRepository({"id": "care-1", "status": "assigned"})
    provider_repository = FakeProviderRepository({})
    assignment_repository = FakeAssignmentRepository(
        assignment={
            "id": "assignment-1",
            "care_request_id": "care-1",
            "doctor_id": "doctor-1",
            "helper_id": "helper-1",
            "doctor_status": "accepted",
            "helper_status": "pending",
            "assignment_status": "partially_accepted",
            "admin_note": None,
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc),
        }
    )
    service = AssignmentService(
        assignment_repository=assignment_repository,
        care_request_repository=care_request_repository,
        provider_repository=provider_repository,
    )

    result = await service.provider_response(
        "assignment-1",
        ProviderAssignmentActionRequest(
            provider_id="helper-1",
            decision="accepted",
        ),
    )

    assert result.assignment_status == "accepted"
    assert care_request_repository.updated_statuses[-1] == ("care-1", "accepted")
    assert assignment_repository.status_updates[-1]["assignment_status"] == "accepted"


@pytest.mark.anyio
async def test_provider_response_rejects_assignment_and_returns_request_to_approved() -> None:
    care_request_repository = FakeCareRequestRepository({"id": "care-1", "status": "assigned"})
    provider_repository = FakeProviderRepository({})
    assignment_repository = FakeAssignmentRepository(
        assignment={
            "id": "assignment-1",
            "care_request_id": "care-1",
            "doctor_id": "doctor-1",
            "helper_id": "helper-1",
            "doctor_status": "pending",
            "helper_status": "pending",
            "assignment_status": "assigned",
            "admin_note": None,
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc),
        }
    )
    service = AssignmentService(
        assignment_repository=assignment_repository,
        care_request_repository=care_request_repository,
        provider_repository=provider_repository,
    )

    result = await service.provider_response(
        "assignment-1",
        ProviderAssignmentActionRequest(
            provider_id="doctor-1",
            decision="rejected",
            rejection_reason="Unavailable for the shift",
        ),
    )

    assert result.assignment_status == "rejected"
    assert care_request_repository.updated_statuses[-1] == ("care-1", "approved")
    assert assignment_repository.status_updates[-1]["assignment_status"] == "rejected"


@pytest.mark.anyio
async def test_provider_response_blocks_unrelated_provider() -> None:
    care_request_repository = FakeCareRequestRepository({"id": "care-1", "status": "assigned"})
    provider_repository = FakeProviderRepository({})
    assignment_repository = FakeAssignmentRepository(
        assignment={
            "id": "assignment-1",
            "care_request_id": "care-1",
            "doctor_id": "doctor-1",
            "helper_id": "helper-1",
            "doctor_status": "pending",
            "helper_status": "pending",
            "assignment_status": "assigned",
            "admin_note": None,
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc),
        }
    )
    service = AssignmentService(
        assignment_repository=assignment_repository,
        care_request_repository=care_request_repository,
        provider_repository=provider_repository,
    )

    with pytest.raises(HTTPException) as exc_info:
        await service.provider_response(
            "assignment-1",
            ProviderAssignmentActionRequest(
                provider_id="unknown-provider",
                decision="accepted",
            ),
        )

    assert exc_info.value.status_code == 403


@pytest.mark.anyio
async def test_update_service_status_moves_assignment_forward() -> None:
    care_request_repository = FakeCareRequestRepository({"id": "care-1", "status": "accepted"})
    provider_repository = FakeProviderRepository({})
    assignment_repository = FakeAssignmentRepository(
        assignment={
            "id": "assignment-1",
            "care_request_id": "care-1",
            "doctor_id": "doctor-1",
            "helper_id": "helper-1",
            "doctor_status": "accepted",
            "helper_status": "accepted",
            "assignment_status": "accepted",
            "admin_note": None,
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc),
        }
    )
    service = AssignmentService(
        assignment_repository=assignment_repository,
        care_request_repository=care_request_repository,
        provider_repository=provider_repository,
    )

    result = await service.update_service_status(
        "assignment-1",
        AssignmentStatusUpdateRequest(
            provider_id="doctor-1",
            status="on_the_way",
            note="Team is heading out",
        ),
    )

    assert result.assignment_status == "on_the_way"
    assert care_request_repository.updated_statuses[-1] == ("care-1", "on_the_way")


@pytest.mark.anyio
async def test_update_service_status_blocks_invalid_transition() -> None:
    care_request_repository = FakeCareRequestRepository({"id": "care-1", "status": "accepted"})
    provider_repository = FakeProviderRepository({})
    assignment_repository = FakeAssignmentRepository(
        assignment={
            "id": "assignment-1",
            "care_request_id": "care-1",
            "doctor_id": "doctor-1",
            "helper_id": "helper-1",
            "doctor_status": "accepted",
            "helper_status": "accepted",
            "assignment_status": "accepted",
            "admin_note": None,
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc),
        }
    )
    service = AssignmentService(
        assignment_repository=assignment_repository,
        care_request_repository=care_request_repository,
        provider_repository=provider_repository,
    )

    with pytest.raises(HTTPException) as exc_info:
        await service.update_service_status(
            "assignment-1",
            AssignmentStatusUpdateRequest(
                provider_id="doctor-1",
                status="completed",
            ),
        )

    assert exc_info.value.status_code == 409
