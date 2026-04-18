from decimal import Decimal

import pytest
from pydantic import ValidationError

from app.schemas.admin import AdminCareRequestUpdateRequest, ReviewActionRequest


def test_review_action_requires_final_price_for_approval() -> None:
    with pytest.raises(ValidationError):
        ReviewActionRequest(
            care_request_id="abc123",
            decision="approved",
        )


def test_review_action_drops_final_price_when_rejected() -> None:
    payload = ReviewActionRequest(
        care_request_id="abc123",
        decision="rejected",
        final_price=Decimal("2500"),
    )

    assert payload.final_price is None


def test_admin_care_request_update_requires_at_least_one_field() -> None:
    with pytest.raises(ValidationError):
        AdminCareRequestUpdateRequest()


def test_admin_care_request_update_accepts_partial_payload() -> None:
    payload = AdminCareRequestUpdateRequest(
        patient_name="Jane Doe",
        offered_budget=Decimal("3500"),
    )

    assert payload.patient_name == "Jane Doe"
    assert payload.offered_budget == Decimal("3500")
