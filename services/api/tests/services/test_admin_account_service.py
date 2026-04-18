from datetime import datetime, timezone

import pytest
from fastapi import HTTPException

from app.schemas.admin import AdminCreateRequest, RoleUpdateRequest
from app.services.admin_account_service import AdminAccountService


class FakeAccountRepository:
    def __init__(self, accounts: list[dict] | None = None) -> None:
        self.accounts = {account["id"]: account for account in (accounts or [])}

    async def list_all(self) -> list[dict]:
        return list(self.accounts.values())

    async def get_by_email(self, email: str) -> dict | None:
        normalized = email.lower()
        return next((account for account in self.accounts.values() if account["email"] == normalized), None)

    async def create(self, payload: dict) -> dict:
        account_id = f"account-{len(self.accounts) + 1}"
        now = datetime.now(timezone.utc)
        account = {
            "id": account_id,
            "full_name": payload["full_name"],
            "email": payload["email"].lower(),
            "phone": payload.get("phone"),
            "password_hash": payload["password_hash"],
            "role": payload["role"],
            "status": payload.get("status", "active"),
            "created_at": now,
            "updated_at": now,
        }
        self.accounts[account_id] = account
        return account

    async def update_role(self, account_id: str, role: str) -> dict | None:
        account = self.accounts.get(account_id)
        if account is None:
            return None
        now = datetime.now(timezone.utc)
        updated = {**account, "role": role, "updated_at": now}
        self.accounts[account_id] = updated
        return updated


@pytest.mark.anyio
async def test_list_users_returns_accounts() -> None:
    now = datetime.now(timezone.utc)
    service = AdminAccountService(
        repository=FakeAccountRepository(
            accounts=[
                {
                    "id": "account-1",
                    "full_name": "Ariana Shah",
                    "email": "admin@meditreat.com",
                    "phone": None,
                    "password_hash": "hashed",
                    "role": "admin",
                    "status": "active",
                    "created_at": now,
                    "updated_at": now,
                }
            ]
        )
    )

    users = await service.list_users()

    assert len(users) == 1
    assert users[0].role == "admin"


@pytest.mark.anyio
async def test_create_admin_rejects_duplicate_email() -> None:
    now = datetime.now(timezone.utc)
    service = AdminAccountService(
        repository=FakeAccountRepository(
            accounts=[
                {
                    "id": "account-1",
                    "full_name": "Ariana Shah",
                    "email": "admin@meditreat.com",
                    "phone": None,
                    "password_hash": "hashed",
                    "role": "admin",
                    "status": "active",
                    "created_at": now,
                    "updated_at": now,
                }
            ]
        )
    )

    with pytest.raises(HTTPException) as exc_info:
        await service.create_admin(
            AdminCreateRequest(
                full_name="Another Admin",
                email="admin@meditreat.com",
                password="StrongPass123",
            )
        )

    assert exc_info.value.status_code == 409


@pytest.mark.anyio
async def test_update_user_role_changes_role() -> None:
    now = datetime.now(timezone.utc)
    service = AdminAccountService(
        repository=FakeAccountRepository(
            accounts=[
                {
                    "id": "account-1",
                    "full_name": "Maya Akter",
                    "email": "maya@meditreat.com",
                    "phone": None,
                    "password_hash": "hashed",
                    "role": "support_member",
                    "status": "active",
                    "created_at": now,
                    "updated_at": now,
                }
            ]
        )
    )

    user = await service.update_user_role("account-1", RoleUpdateRequest(role="doctor"))

    assert user.role == "doctor"
