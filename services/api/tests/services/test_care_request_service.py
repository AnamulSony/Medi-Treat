from datetime import datetime, timezone
from decimal import Decimal

import pytest

from app.schemas.care_request import CareRequestCreate
from app.services.care_request_service import CareRequestService
from app.schemas.admin import AdminCareRequestUpdateRequest


class FakeCareRequestRepository:
    def __init__(self) -> None:
        self.items: list[dict] = []

    async def create(self, payload: dict) -> dict:
        now = datetime.now(timezone.utc)
        document = {
            "id": "care-request-1",
            "patient_name": payload["patient_name"],
            "care_type": payload["care_type"],
            "offered_budget": payload["offered_budget"],
            "status": "submitted",
            "preferred_time": payload["preferred_time"],
            "duration_hours": payload["duration_hours"],
            "condition_note": payload["condition_note"],
            "location_text": payload["location_text"],
            "final_price": None,
            "admin_note": None,
            "created_at": now,
            "updated_at": now,
        }
        self.items = [document]
        return document

    async def get_by_id(self, care_request_id: str) -> dict | None:
        for item in self.items:
            if item["id"] == care_request_id:
                return item
        return None

    async def list_all(self) -> list[dict]:
        return list(self.items)

    async def update_admin_fields(self, care_request_id: str, payload: dict) -> dict | None:
        for index, item in enumerate(self.items):
            if item["id"] == care_request_id:
                updated = {
                    **item,
                    **payload,
                    "updated_at": datetime.now(timezone.utc),
                }
                self.items[index] = updated
                return updated
        return None


class FakeAssignmentRepository:
    def __init__(self, assignment: dict | None = None) -> None:
        self.assignment = assignment

    async def get_by_care_request_id(self, care_request_id: str) -> dict | None:
        if self.assignment and self.assignment["care_request_id"] == care_request_id:
            return self.assignment
        return None


class FakeProviderRepository:
    def __init__(self, providers: dict[str, dict] | None = None) -> None:
        self.providers = providers or {}

    async def get_by_id(self, provider_id: str) -> dict | None:
        return self.providers.get(provider_id)


class FakePaymentRepository:
    def __init__(self, payment: dict | None = None) -> None:
        self.payment = payment

    async def get_by_care_request_id(self, care_request_id: str) -> dict | None:
        return self.payment if self.payment and self.payment["care_request_id"] == care_request_id else None


class FakeReviewRepository:
    def __init__(self, review: dict | None = None) -> None:
        self.review = review

    async def get_by_care_request_id(self, care_request_id: str) -> dict | None:
        return self.review if self.review and self.review["care_request_id"] == care_request_id else None


class FakeLocationRepository:
    def __init__(self, location: dict | None = None) -> None:
        self.location = location

    async def get_latest_by_assignment(self, assignment_id: str) -> dict | None:
        return self.location if self.location and self.location["assignment_id"] == assignment_id else None


@pytest.mark.anyio
async def test_create_request_returns_submitted_care_request() -> None:
    service = CareRequestService(repository=FakeCareRequestRepository())

    payload = CareRequestCreate(
        patient_name="John Doe",
        care_type="Post-surgery dressing",
        offered_budget=Decimal("2500"),
        preferred_time="2026-04-16T10:00:00Z",
        duration_hours=2,
        condition_note="Needs wound dressing change",
        location_text="Dhanmondi, Dhaka",
    )

    result = await service.create_request(payload)

    assert result.id == "care-request-1"
    assert result.status == "submitted"
    assert result.offered_budget == Decimal("2500")


@pytest.mark.anyio
async def test_get_request_returns_assignment_payment_and_review_summary() -> None:
    now = datetime.now(timezone.utc)
    repository = FakeCareRequestRepository()
    repository.items = [
        {
            "id": "care-request-1",
            "patient_name": "John Doe",
            "care_type": "Post-surgery dressing",
            "offered_budget": Decimal("2500"),
            "status": "on_the_way",
            "preferred_time": "2026-04-16T10:00:00Z",
            "duration_hours": 2,
            "condition_note": "Needs wound dressing change",
            "location_text": "Dhanmondi, Dhaka",
            "final_price": Decimal("3000"),
            "admin_note": "Approved for same-day visit",
            "created_at": now,
            "updated_at": now,
        }
    ]
    service = CareRequestService(
        repository=repository,
        assignment_repository=FakeAssignmentRepository(
            {
                "id": "assignment-1",
                "care_request_id": "care-request-1",
                "doctor_id": "doctor-1",
                "helper_id": "helper-1",
                "doctor_status": "accepted",
                "helper_status": "accepted",
                "assignment_status": "on_the_way",
                "admin_note": "Bring dressing supplies",
            }
        ),
        provider_repository=FakeProviderRepository(
            {
                "doctor-1": {
                    "id": "doctor-1",
                    "full_name": "Dr. Sarah Islam",
                    "phone": "01710000000",
                    "role": "doctor",
                    "verification_status": "verified",
                },
                "helper-1": {
                    "id": "helper-1",
                    "full_name": "Rina Akter",
                    "phone": "01710000001",
                    "role": "helper",
                    "verification_status": "verified",
                },
            }
        ),
        payment_repository=FakePaymentRepository(
            {
                "id": "payment-1",
                "care_request_id": "care-request-1",
                "amount": Decimal("3000"),
                "method": "cash",
                "status": "pending",
                "transaction_reference": None,
                "paid_at": None,
                "created_at": now,
                "updated_at": now,
            }
        ),
        review_repository=FakeReviewRepository(),
        location_repository=FakeLocationRepository(
            {
                "id": "loc-1",
                "assignment_id": "assignment-1",
                "provider_id": "doctor-1",
                "latitude": 23.751,
                "longitude": 90.39,
                "accuracy_meters": 10,
                "created_at": now,
            }
        ),
    )

    result = await service.get_request("care-request-1")

    assert result.assignment_id == "assignment-1"
    assert result.patient_visible_status == "on_the_way"
    assert result.assignment is not None
    assert result.assignment.doctor.full_name == "Dr. Sarah Islam"
    assert result.payment is not None
    assert result.payment.amount == Decimal("3000")


@pytest.mark.anyio
async def test_list_requests_returns_latest_first() -> None:
    older = datetime(2026, 4, 15, tzinfo=timezone.utc)
    newer = datetime(2026, 4, 16, tzinfo=timezone.utc)
    repository = FakeCareRequestRepository()
    repository.items = [
        {
            "id": "care-request-2",
            "patient_name": "Older Patient",
            "care_type": "Older care",
            "offered_budget": Decimal("1500"),
            "status": "completed",
            "preferred_time": "2026-04-15T10:00:00Z",
            "duration_hours": 1,
            "condition_note": None,
            "location_text": "Banani, Dhaka",
            "final_price": Decimal("2000"),
            "admin_note": None,
            "created_at": older,
            "updated_at": older,
        },
        {
            "id": "care-request-1",
            "patient_name": "Newer Patient",
            "care_type": "Newer care",
            "offered_budget": Decimal("2500"),
            "status": "submitted",
            "preferred_time": "2026-04-16T10:00:00Z",
            "duration_hours": 2,
            "condition_note": None,
            "location_text": "Dhanmondi, Dhaka",
            "final_price": None,
            "admin_note": None,
            "created_at": newer,
            "updated_at": newer,
        },
    ]
    repository.items.sort(key=lambda item: item["created_at"], reverse=True)
    service = CareRequestService(
        repository=repository,
        assignment_repository=FakeAssignmentRepository(),
        provider_repository=FakeProviderRepository(),
        payment_repository=FakePaymentRepository(),
        review_repository=FakeReviewRepository(),
        location_repository=FakeLocationRepository(),
    )

    result = await service.list_requests()

    assert [item.id for item in result] == ["care-request-1", "care-request-2"]


@pytest.mark.anyio
async def test_update_request_allows_admin_to_edit_request_fields() -> None:
    now = datetime.now(timezone.utc)
    repository = FakeCareRequestRepository()
    repository.items = [
        {
            "id": "care-request-1",
            "patient_name": "John Doe",
            "care_type": "Post-surgery dressing",
            "offered_budget": Decimal("2500"),
            "status": "submitted",
            "preferred_time": "2026-04-16T10:00:00Z",
            "duration_hours": 2,
            "condition_note": "Needs wound dressing change",
            "location_text": "Dhanmondi, Dhaka",
            "final_price": None,
            "admin_note": None,
            "created_at": now,
            "updated_at": now,
        }
    ]
    service = CareRequestService(
        repository=repository,
        assignment_repository=FakeAssignmentRepository(),
        provider_repository=FakeProviderRepository(),
        payment_repository=FakePaymentRepository(),
        review_repository=FakeReviewRepository(),
        location_repository=FakeLocationRepository(),
    )

    result = await service.update_request(
        "care-request-1",
        AdminCareRequestUpdateRequest(
            patient_name="Jane Doe",
            offered_budget=Decimal("3200"),
            status="approved",
            final_price=Decimal("3600"),
            admin_note="Updated by admin",
        ),
    )

    assert result.patient_name == "Jane Doe"
    assert result.offered_budget == Decimal("3200")
    assert result.status == "approved"
    assert result.final_price == Decimal("3600")
    assert result.admin_note == "Updated by admin"
