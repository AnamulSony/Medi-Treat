from typing import Literal

from pydantic import BaseModel, EmailStr


class ProviderCreate(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    role: Literal["doctor", "helper"]


class ProviderResponse(BaseModel):
    id: str
    full_name: str
    role: Literal["doctor", "helper"]
    verification_status: str
    availability_status: str
