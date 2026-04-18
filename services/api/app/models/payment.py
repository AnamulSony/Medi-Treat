from decimal import Decimal

from pydantic import BaseModel


class PaymentModel(BaseModel):
    care_request_id: str
    amount: Decimal
    status: str
