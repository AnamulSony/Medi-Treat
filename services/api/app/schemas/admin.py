from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, EmailStr, Field, model_validator

from app.schemas.auth import AdminRole


class ReviewActionRequest(BaseModel):
    care_request_id: str
    decision: Literal["approved", "rejected"]
    final_price: Decimal | None = None
    admin_note: str | None = None

    @model_validator(mode="after")
    def validate_final_price(self) -> "ReviewActionRequest":
        if self.decision == "approved" and self.final_price is None:
            raise ValueError("final_price is required when approving a care request")
        if self.decision == "rejected":
            self.final_price = None
        return self


class ReviewActionResponse(BaseModel):
    care_request_id: str
    decision: str
    status: str
    final_price: Decimal | None = None
    admin_note: str | None = None
    reviewed_at: datetime


class ReviewQueueItem(BaseModel):
    id: str
    patient_name: str
    care_type: str
    status: str
    offered_budget: Decimal
    preferred_time: str
    created_at: datetime


class AdminCreateRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class RoleUpdateRequest(BaseModel):
    role: AdminRole


class AdminUserUpdateRequest(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    email: EmailStr | None = None
    role: AdminRole | None = None
    status: Literal["active", "pending"] | None = None

    @model_validator(mode="after")
    def validate_has_updates(self) -> "AdminUserUpdateRequest":
        if not self.model_fields_set:
            raise ValueError("at least one field must be provided for update")
        return self


class AdminCareRequestUpdateRequest(BaseModel):
    patient_name: str | None = Field(default=None, min_length=1)
    care_type: str | None = Field(default=None, min_length=1)
    offered_budget: Decimal | None = Field(default=None, gt=0)
    preferred_time: str | None = Field(default=None, min_length=1)
    duration_hours: int | None = Field(default=None, gt=0)
    condition_note: str | None = None
    location_text: str | None = Field(default=None, min_length=1)
    status: str | None = Field(default=None, min_length=1)
    final_price: Decimal | None = Field(default=None, gt=0)
    admin_note: str | None = None

    @model_validator(mode="after")
    def validate_has_updates(self) -> "AdminCareRequestUpdateRequest":
        if not self.model_fields_set:
            raise ValueError("at least one field must be provided for update")
        return self
