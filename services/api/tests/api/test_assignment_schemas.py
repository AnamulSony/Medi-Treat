import pytest
from pydantic import ValidationError

from app.schemas.assignment import AssignmentCreate, ProviderAssignmentActionRequest


def test_assignment_requires_distinct_doctor_and_helper() -> None:
    with pytest.raises(ValidationError):
        AssignmentCreate(
            care_request_id="care-id",
            doctor_id="same-provider",
            helper_id="same-provider",
        )


def test_rejection_requires_reason() -> None:
    with pytest.raises(ValidationError):
        ProviderAssignmentActionRequest(
            provider_id="provider-id",
            decision="rejected",
        )
