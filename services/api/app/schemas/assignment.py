from datetime import datetime
from typing import Literal

from pydantic import BaseModel, model_validator


class AssignmentCreate(BaseModel):
    care_request_id: str
    doctor_id: str
    helper_id: str
    admin_note: str | None = None

    @model_validator(mode="after")
    def validate_distinct_providers(self) -> "AssignmentCreate":
        if self.doctor_id == self.helper_id:
            raise ValueError("doctor_id and helper_id must be different")
        return self


class AssignmentAdminUpdateRequest(BaseModel):
    doctor_id: str
    helper_id: str
    admin_note: str | None = None

    @model_validator(mode="after")
    def validate_distinct_providers(self) -> "AssignmentAdminUpdateRequest":
        if self.doctor_id == self.helper_id:
            raise ValueError("doctor_id and helper_id must be different")
        return self


class AssignmentResponse(BaseModel):
    id: str
    care_request_id: str
    doctor_id: str
    helper_id: str
    doctor_status: str
    helper_status: str
    assignment_status: str
    admin_note: str | None = None
    created_at: datetime
    updated_at: datetime


class ProviderAssignmentActionRequest(BaseModel):
    provider_id: str
    decision: Literal["accepted", "rejected"]
    rejection_reason: str | None = None

    @model_validator(mode="after")
    def validate_rejection_reason(self) -> "ProviderAssignmentActionRequest":
        if self.decision == "rejected" and not self.rejection_reason:
            raise ValueError("rejection_reason is required when rejecting an assignment")
        if self.decision == "accepted":
            self.rejection_reason = None
        return self


class AssignmentStatusUpdateRequest(BaseModel):
    provider_id: str
    status: Literal["on_the_way", "arrived", "in_service", "completed", "cancelled"]
    note: str | None = None
