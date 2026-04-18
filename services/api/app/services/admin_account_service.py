from fastapi import HTTPException, status

from app.core.security import hash_password
from app.repositories.account_repository import AccountRepository
from app.schemas.admin import AdminCreateRequest, AdminUserUpdateRequest, RoleUpdateRequest
from app.schemas.auth import AuthUserResponse


class AdminAccountService:
    def __init__(self, repository: AccountRepository | None = None) -> None:
        self.repository = repository or AccountRepository()

    async def list_users(self) -> list[AuthUserResponse]:
        accounts = await self.repository.list_all()
        return [AuthUserResponse.model_validate(account) for account in accounts]

    async def create_admin(self, payload: AdminCreateRequest) -> AuthUserResponse:
        existing_account = await self.repository.get_by_email(payload.email)
        if existing_account is not None:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="This email already exists")

        account = await self.repository.create(
            {
                "full_name": payload.full_name,
                "email": payload.email,
                "password_hash": hash_password(payload.password),
                "role": "admin",
                "status": "active",
            }
        )
        return AuthUserResponse.model_validate(account)

    async def update_user_role(self, user_id: str, payload: RoleUpdateRequest) -> AuthUserResponse:
        account = await self.repository.update_role(user_id, payload.role)
        if account is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        return AuthUserResponse.model_validate(account)

    async def delete_user(self, user_id: str) -> None:
        deleted = await self.repository.delete_by_id(user_id)
        if not deleted:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    async def update_user(self, user_id: str, payload: AdminUserUpdateRequest) -> AuthUserResponse:
        if payload.email is not None:
            existing_account = await self.repository.get_by_email(payload.email)
            if existing_account is not None and existing_account["id"] != user_id:
                raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="This email already exists")

        account = await self.repository.update_fields(
            user_id,
            payload.model_dump(exclude_unset=True),
        )
        if account is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        return AuthUserResponse.model_validate(account)
