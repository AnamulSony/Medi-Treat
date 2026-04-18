from datetime import datetime, timezone
from decimal import Decimal

import pytest
from fastapi import HTTPException

from app.schemas.review import ReviewCreate
from app.services.review_service import ReviewService


class FakeReviewRepository:
    def __init__(self, existing: dict | None = None) -> None:
        self.existing = existing

    async def get_by_care_request_id(self, care_request_id: str) -> dict | None:
        return self.existing

    async def create(self, payload: dict) -> dict:
        self.existing = {
            "id": "review-1",
            **payload,
            "created_at": datetime.now(timezone.utc),
        }
        return self.existing


class FakeCareRequestRepository:
    def __init__(self, care_request: dict | None) -> None:
        self.care_request = care_request

    async def get_by_id(self, care_request_id: str) -> dict | None:
        return self.care_request


class FakePaymentRepository:
    def __init__(self, payment: dict | None) -> None:
        self.payment = payment

    async def get_by_care_request_id(self, care_request_id: str) -> dict | None:
        return self.payment


@pytest.mark.anyio
async def test_create_review_requires_paid_completed_request() -> None:
    service = ReviewService(
        review_repository=FakeReviewRepository(),
        care_request_repository=FakeCareRequestRepository({"id": "care-1", "status": "completed"}),
        payment_repository=FakePaymentRepository(
            {
                "id": "payment-1",
                "care_request_id": "care-1",
                "amount": Decimal("3000"),
                "method": "cash",
                "status": "paid",
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc),
            }
        ),
    )

    result = await service.create_review(
        ReviewCreate(care_request_id="care-1", rating=5, comment="Very helpful")
    )

    assert result.rating == 5


@pytest.mark.anyio
async def test_create_review_blocks_unpaid_service() -> None:
    service = ReviewService(
        review_repository=FakeReviewRepository(),
        care_request_repository=FakeCareRequestRepository({"id": "care-1", "status": "completed"}),
        payment_repository=FakePaymentRepository(
            {
                "id": "payment-1",
                "care_request_id": "care-1",
                "amount": Decimal("3000"),
                "method": "cash",
                "status": "pending",
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc),
            }
        ),
    )

    with pytest.raises(HTTPException) as exc_info:
        await service.create_review(
            ReviewCreate(care_request_id="care-1", rating=4, comment="Good service")
        )

    assert exc_info.value.status_code == 409
