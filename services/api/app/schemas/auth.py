from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field

AdminRole = Literal["admin", "user", "doctor", "support_member"]
AccountStatus = Literal["active", "pending"]


class AuthUserResponse(BaseModel):
    id: str
    full_name: str
    email: EmailStr | None = None
    phone: str | None = None
    role: AdminRole
    status: AccountStatus
    created_at: datetime
    updated_at: datetime


class AdminSignInRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class AdminSignUpRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class PatientSignInRequest(BaseModel):
    phone: str = Field(min_length=7, max_length=30)
    password: str = Field(min_length=8, max_length=128)


class PatientSignUpRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr | None = None
    phone: str = Field(min_length=7, max_length=30)
    password: str = Field(min_length=8, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: AuthUserResponse
