from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field, model_validator


class PaymentCreate(BaseModel):
    care_request_id: str
    amount: Decimal | None = Field(default=None, gt=0)
    method: Literal["cash", "card", "mobile_banking", "bank_transfer"]


class PaymentConfirm(BaseModel):
    method: Literal["cash", "card", "mobile_banking", "bank_transfer"]
    transaction_reference: str | None = None


class PaymentResponse(BaseModel):
    id: str
    care_request_id: str
    amount: Decimal
    method: str
    status: str
    transaction_reference: str | None = None
    paid_at: datetime | None = None
    created_at: datetime
    updated_at: datetime

