from fastapi import HTTPException, status

from app.core.security import create_access_token, create_refresh_token, decode_token, hash_password, verify_password
from app.repositories.account_repository import AccountRepository
from app.schemas.auth import (
    AdminSignInRequest,
    AdminSignUpRequest,
    AuthUserResponse,
    PatientSignInRequest,
    PatientSignUpRequest,
    TokenResponse,
)


def _build_user_response(account: dict) -> AuthUserResponse:
    return AuthUserResponse.model_validate(account)


class AuthService:
    def __init__(self, repository: AccountRepository | None = None) -> None:
        self.repository = repository or AccountRepository()

    async def sign_in_admin(self, payload: AdminSignInRequest) -> TokenResponse:
        return await self._sign_in_by_email_role(
            email=payload.email,
            password=payload.password,
            role="admin",
            not_found_message="No admin account found with this email",
        )

    async def sign_up_admin(self, payload: AdminSignUpRequest) -> TokenResponse:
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
        return self._build_token_response(account)

    async def sign_in_patient(self, payload: PatientSignInRequest) -> TokenResponse:
        return await self._sign_in_by_role(
            lookup_field="phone",
            identifier=payload.phone,
            password=payload.password,
            role="user",
            not_found_message="No patient account found with this phone number",
        )

    async def sign_up_patient(self, payload: PatientSignUpRequest) -> TokenResponse:
        existing_phone = await self.repository.get_by_phone(payload.phone)
        if existing_phone is not None:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="This phone number already exists")

        if payload.email:
            existing_account = await self.repository.get_by_email(payload.email)
        else:
            existing_account = None

        if existing_account is not None:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="This email already exists")

        account = await self.repository.create(
            {
                "full_name": payload.full_name,
                "email": payload.email,
                "phone": payload.phone,
                "password_hash": hash_password(payload.password),
                "role": "user",
                "status": "active",
            }
        )
        return self._build_token_response(account)

    async def get_current_user(self, token: str) -> AuthUserResponse:
        try:
            payload = decode_token(token, expected_type="access")
        except ValueError as exc:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)) from exc

        account = await self.repository.get_by_id(payload["sub"])
        if account is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Account not found")

        return _build_user_response(account)

    def _build_token_response(self, account: dict) -> TokenResponse:
        claims = {"email": account["email"], "role": account["role"]}
        return TokenResponse(
            access_token=create_access_token(account["id"], claims=claims),
            refresh_token=create_refresh_token(account["id"], claims=claims),
            user=_build_user_response(account),
        )

    async def _sign_in_by_email_role(
        self,
        *,
        email: str,
        password: str,
        role: str,
        not_found_message: str,
    ) -> TokenResponse:
        return await self._sign_in_by_role(
            lookup_field="email",
            identifier=email,
            password=password,
            role=role,
            not_found_message=not_found_message,
        )

    async def _sign_in_by_role(
        self,
        *,
        lookup_field: str,
        identifier: str,
        password: str,
        role: str,
        not_found_message: str,
    ) -> TokenResponse:
        if lookup_field == "phone":
            account = await self.repository.get_by_phone(identifier)
        else:
            account = await self.repository.get_by_email(identifier)

        if account is None or account["role"] != role:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=not_found_message)

        if not verify_password(password, account["password_hash"]):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

        return self._build_token_response(account)
