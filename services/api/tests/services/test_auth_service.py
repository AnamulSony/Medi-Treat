from datetime import datetime, timezone

import pytest
from fastapi import HTTPException

from app.core.security import decode_token
from app.schemas.auth import AdminSignInRequest, AdminSignUpRequest, PatientSignInRequest, PatientSignUpRequest
from app.services.auth_service import AuthService


class FakeAccountRepository:
    def __init__(self) -> None:
        self.accounts: dict[str, dict] = {}

    async def create(self, payload: dict) -> dict:
        account_id = f"account-{len(self.accounts) + 1}"
        now = datetime.now(timezone.utc)
        email = payload.get("email")
        account = {
            "id": account_id,
            "full_name": payload["full_name"],
            "email": email.lower() if isinstance(email, str) else None,
            "phone": payload.get("phone"),
            "password_hash": payload["password_hash"],
            "role": payload["role"],
            "status": payload.get("status", "active"),
            "created_at": now,
            "updated_at": now,
        }
        self.accounts[account_id] = account
        return account

    async def get_by_email(self, email: str) -> dict | None:
        normalized = email.lower()
        return next((account for account in self.accounts.values() if account["email"] == normalized), None)

    async def get_by_phone(self, phone: str) -> dict | None:
        return next((account for account in self.accounts.values() if account["phone"] == phone), None)

    async def get_by_id(self, account_id: str) -> dict | None:
        return self.accounts.get(account_id)


@pytest.mark.anyio
async def test_sign_up_admin_creates_account_and_tokens() -> None:
    repository = FakeAccountRepository()
    service = AuthService(repository=repository)

    response = await service.sign_up_admin(
        AdminSignUpRequest(
            full_name="Ariana Shah",
            email="admin@meditreat.com",
            password="StrongPass123",
        )
    )

    assert response.user.email == "admin@meditreat.com"
    access_payload = decode_token(response.access_token, expected_type="access")
    assert access_payload["sub"] == response.user.id
    assert access_payload["role"] == "admin"


@pytest.mark.anyio
async def test_sign_in_admin_returns_tokens_for_existing_admin() -> None:
    repository = FakeAccountRepository()
    service = AuthService(repository=repository)
    created = await service.sign_up_admin(
        AdminSignUpRequest(
            full_name="Ariana Shah",
            email="admin@meditreat.com",
            password="StrongPass123",
        )
    )

    response = await service.sign_in_admin(
        AdminSignInRequest(
            email="admin@meditreat.com",
            password="StrongPass123",
        )
    )

    assert response.user.id == created.user.id
    assert response.refresh_token


@pytest.mark.anyio
async def test_sign_in_admin_rejects_wrong_password() -> None:
    repository = FakeAccountRepository()
    service = AuthService(repository=repository)
    await service.sign_up_admin(
        AdminSignUpRequest(
            full_name="Ariana Shah",
            email="admin@meditreat.com",
            password="StrongPass123",
        )
    )

    with pytest.raises(HTTPException) as exc_info:
        await service.sign_in_admin(
            AdminSignInRequest(
                email="admin@meditreat.com",
                password="WrongPass123",
            )
        )

    assert exc_info.value.status_code == 401


@pytest.mark.anyio
async def test_get_current_user_reads_access_token() -> None:
    repository = FakeAccountRepository()
    service = AuthService(repository=repository)
    response = await service.sign_up_admin(
        AdminSignUpRequest(
            full_name="Ariana Shah",
            email="admin@meditreat.com",
            password="StrongPass123",
        )
    )

    current_user = await service.get_current_user(response.access_token)

    assert current_user.id == response.user.id


@pytest.mark.anyio
async def test_sign_up_patient_creates_user_account_with_phone() -> None:
    repository = FakeAccountRepository()
    service = AuthService(repository=repository)

    response = await service.sign_up_patient(
        PatientSignUpRequest(
            full_name="Sharmin Begum",
            email=None,
            phone="01710000000",
            password="Patient@123",
        )
    )

    assert response.user.email is None
    assert response.user.phone == "01710000000"
    assert response.user.role == "user"


@pytest.mark.anyio
async def test_sign_in_patient_returns_tokens_for_existing_user() -> None:
    repository = FakeAccountRepository()
    service = AuthService(repository=repository)
    created = await service.sign_up_patient(
        PatientSignUpRequest(
            full_name="Sharmin Begum",
            email=None,
            phone="01710000000",
            password="Patient@123",
        )
    )

    response = await service.sign_in_patient(
        PatientSignInRequest(
            phone="01710000000",
            password="Patient@123",
        )
    )

    assert response.user.id == created.user.id
    assert response.user.role == "user"
    assert response.refresh_token
