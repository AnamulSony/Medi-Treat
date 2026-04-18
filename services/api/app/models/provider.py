from typing import Literal

from pydantic import BaseModel, EmailStr


class ProviderModel(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    role: Literal["doctor", "helper"]
