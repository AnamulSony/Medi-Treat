from datetime import datetime, timezone
from decimal import Decimal

import pytest
from fastapi import HTTPException

from app.schemas.payment import PaymentConfirm, PaymentCreate
from app.services.payment_service import PaymentService


class FakePaymentRepository:
    def __init__(self, existing: dict | None = None) -> None:
        self.existing = existing

    async def get_by_care_request_id(self, care_request_id: str) -> dict | None:
        return self.existing

    async def create(self, *, care_request_id: str, amount: Decimal, method: str) -> dict:
        now = datetime.now(timezone.utc)
        self.existing = {
            "id": "payment-1",
            "care_request_id": care_request_id,
            "amount": amount,
            "method": method,
            "status": "pending",
            "transaction_reference": None,
            "paid_at": None,
            "created_at": now,
            "updated_at": now,
        }
        return self.existing

    async def confirm(self, care_request_id: str, *, method: str, transaction_reference: str | None) -> dict | None:
        if self.existing is None:
            return None
        now = datetime.now(timezone.utc)
        self.existing = {
            **self.existing,
            "status": "paid",
            "method": method,
            "transaction_reference": transaction_reference,
            "paid_at": now,
            "updated_at": now,
        }
        return self.existing


class FakeCareRequestRepository:
    def __init__(self, care_request: dict | None) -> None:
        self.care_request = care_request

    async def get_by_id(self, care_request_id: str) -> dict | None:
        return self.care_request


@pytest.mark.anyio
async def test_create_payment_uses_final_price_when_amount_missing() -> None:
    service = PaymentService(
        payment_repository=FakePaymentRepository(),
        care_request_repository=FakeCareRequestRepository(
            {"id": "care-1", "status": "approved", "final_price": Decimal("3500")}
        ),
    )

    result = await service.create_payment(
        PaymentCreate(
            care_request_id="care-1",
            amount=None,
            method="cash",
        )
    )

    assert result.amount == Decimal("3500")
    assert result.status == "pending"


@pytest.mark.anyio
async def test_confirm_payment_requires_completed_service() -> None:
    service = PaymentService(
        payment_repository=FakePaymentRepository(
            existing={
                "id": "payment-1",
                "care_request_id": "care-1",
                "amount": Decimal("3500"),
                "method": "cash",
                "status": "pending",
                "transaction_reference": None,
                "paid_at": None,
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc),
            }
        ),
        care_request_repository=FakeCareRequestRepository({"id": "care-1", "status": "in_service"}),
    )

    with pytest.raises(HTTPException) as exc_info:
        await service.confirm_payment(
            "care-1",
            PaymentConfirm(method="cash"),
        )

    assert exc_info.value.status_code == 409
