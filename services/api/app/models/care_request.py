from decimal import Decimal

from pydantic import BaseModel


class CareRequestModel(BaseModel):
    patient_name: str
    care_type: str
    offered_budget: Decimal
    status: str
