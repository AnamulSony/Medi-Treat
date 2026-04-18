from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field


class CareRequestCreate(BaseModel):
    patient_name: str
    care_type: str
    offered_budget: Decimal = Field(gt=0)
    preferred_time: str
    duration_hours: int = Field(gt=0)
    condition_note: str | None = None
    location_text: str


class CareRequestResponse(BaseModel):
    id: str
    patient_name: str
    care_type: str
    offered_budget: Decimal
    status: str
    preferred_time: str
    duration_hours: int
    condition_note: str | None = None
    location_text: str
    final_price: Decimal | None = None
    admin_note: str | None = None
    created_at: datetime
    updated_at: datetime


class ProviderSummary(BaseModel):
    id: str
    full_name: str
    phone: str
    role: str
    verification_status: str | None = None


class TrackingSnapshot(BaseModel):
    provider_id: str
    latitude: float
    longitude: float
    accuracy_meters: float | None = None
    created_at: datetime


class PaymentSummary(BaseModel):
    id: str
    amount: Decimal
    method: str
    status: str
    transaction_reference: str | None = None
    paid_at: datetime | None = None
    created_at: datetime
    updated_at: datetime


class ReviewSummary(BaseModel):
    id: str
    rating: int
    comment: str | None = None
    created_at: datetime


class AssignmentSummary(BaseModel):
    id: str
    doctor_status: str
    helper_status: str
    assignment_status: str
    admin_note: str | None = None
    doctor: ProviderSummary
    helper: ProviderSummary
    latest_location: TrackingSnapshot | None = None


class CareRequestDetailResponse(BaseModel):
    id: str
    patient_name: str
    care_type: str
    offered_budget: Decimal
    status: str
    patient_visible_status: str
    preferred_time: str
    duration_hours: int
    condition_note: str | None = None
    location_text: str
    final_price: Decimal | None = None
    admin_note: str | None = None
    review_status: str
    review_note: str | None = None
    assignment_id: str | None = None
    assignment: AssignmentSummary | None = None
    payment: PaymentSummary | None = None
    review: ReviewSummary | None = None
    created_at: datetime
    updated_at: datetime
