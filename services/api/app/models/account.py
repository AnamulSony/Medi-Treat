from typing import Literal

from pydantic import BaseModel, EmailStr


class AccountModel(BaseModel):
    full_name: str
    email: EmailStr | None = None
    phone: str | None = None
    password_hash: str
    role: Literal["admin", "user", "doctor", "support_member"]
    status: Literal["active", "pending"] = "active"
