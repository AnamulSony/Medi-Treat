from datetime import datetime, timezone
from decimal import Decimal

import pytest
from fastapi import HTTPException

from app.schemas.admin import ReviewActionRequest
from app.services.admin_review_service import AdminReviewService


class FakeAdminReviewRepository:
    def __init__(self, initial_request: dict | None = None) -> None:
        self.initial_request = initial_request
        self.updated_payload: dict | None = None

    async def get_by_id(self, care_request_id: str) -> dict | None:
        return self.initial_request

    async def update_review(
        self,
        care_request_id: str,
        *,
        status: str,
        final_price: Decimal | None,
        admin_note: str | None,
    ) -> dict | None:
        if self.initial_request is None:
            return None
        now = datetime.now(timezone.utc)
        self.updated_payload = {
            "care_request_id": care_request_id,
            "status": status,
            "final_price": final_price,
            "admin_note": admin_note,
        }
        updated = dict(self.initial_request)
        updated.update(
            {
                "status": status,
                "final_price": final_price,
                "admin_note": admin_note,
                "updated_at": now,
            }
        )
        return updated

    async def list_by_status(self, statuses: list[str]) -> list[dict]:
        if self.initial_request is None or self.initial_request["status"] not in statuses:
            return []
        return [self.initial_request]


@pytest.mark.anyio
async def test_review_request_approves_submitted_request() -> None:
    repository = FakeAdminReviewRepository(
        initial_request={
            "id": "care-request-1",
            "patient_name": "John Doe",
            "care_type": "Post-surgery visit",
            "status": "submitted",
            "offered_budget": Decimal("2000"),
            "preferred_time": "2026-04-16T10:00:00Z",
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc),
        }
    )
    service = AdminReviewService(repository=repository)

    result = await service.review_request(
        ReviewActionRequest(
            care_request_id="care-request-1",
            decision="approved",
            final_price=Decimal("3000"),
            admin_note="Approved after review",
        )
    )

    assert result.status == "approved"
    assert result.final_price == Decimal("3000")
    assert repository.updated_payload == {
        "care_request_id": "care-request-1",
        "status": "approved",
        "final_price": Decimal("3000"),
        "admin_note": "Approved after review",
    }


@pytest.mark.anyio
async def test_review_request_blocks_already_completed_request() -> None:
    repository = FakeAdminReviewRepository(
        initial_request={
            "id": "care-request-1",
            "patient_name": "John Doe",
            "care_type": "Post-surgery visit",
            "status": "completed",
            "offered_budget": Decimal("2000"),
            "preferred_time": "2026-04-16T10:00:00Z",
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc),
        }
    )
    service = AdminReviewService(repository=repository)

    with pytest.raises(HTTPException) as exc_info:
        await service.review_request(
            ReviewActionRequest(
                care_request_id="care-request-1",
                decision="rejected",
                admin_note="Too late to review",
            )
        )

    assert exc_info.value.status_code == 409


@pytest.mark.anyio
async def test_get_review_queue_returns_only_reviewable_items() -> None:
    initial_request = {
        "id": "care-request-1",
        "patient_name": "John Doe",
        "care_type": "Post-surgery visit",
        "status": "submitted",
        "offered_budget": Decimal("2000"),
        "preferred_time": "2026-04-16T10:00:00Z",
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
    }
    service = AdminReviewService(repository=FakeAdminReviewRepository(initial_request=initial_request))

    result = await service.get_review_queue()

    assert len(result) == 1
    assert result[0].id == "care-request-1"
