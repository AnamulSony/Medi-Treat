from app.core.config import settings
from app.core.security import hash_password
from app.repositories.account_repository import AccountRepository
from app.repositories.care_request_repository import CareRequestRepository
from app.repositories.provider_repository import ProviderRepository


class BootstrapService:
    def __init__(
        self,
        account_repository: AccountRepository | None = None,
        provider_repository: ProviderRepository | None = None,
        care_request_repository: CareRequestRepository | None = None,
    ) -> None:
        self.account_repository = account_repository or AccountRepository()
        self.provider_repository = provider_repository or ProviderRepository()
        self.care_request_repository = care_request_repository or CareRequestRepository()

    async def seed(self) -> None:
        await self._ensure_initial_admin()
        if settings.SEED_SAMPLE_DATA:
            await self._ensure_sample_accounts()
            await self._ensure_sample_providers()
            await self._ensure_sample_requests()

    async def _ensure_initial_admin(self) -> None:
        existing = await self.account_repository.get_by_email(settings.INITIAL_ADMIN_EMAIL)
        if existing is not None:
            return

        await self.account_repository.create(
            {
                "full_name": settings.INITIAL_ADMIN_FULL_NAME,
                "email": settings.INITIAL_ADMIN_EMAIL,
                "password_hash": hash_password(settings.INITIAL_ADMIN_PASSWORD),
                "role": "admin",
                "status": "active",
            }
        )

    async def _ensure_sample_accounts(self) -> None:
        sample_accounts = [
            {
                "full_name": "Dr. Nabila Rahman",
                "email": "nabila@meditreat.com",
                "password_hash": hash_password("Doctor@123"),
                "role": "doctor",
                "status": "active",
            },
            {
                "full_name": "Maya Akter",
                "email": "maya@meditreat.com",
                "password_hash": hash_password("Support@123"),
                "role": "support_member",
                "status": "active",
            },
            {
                "full_name": "Sharmin Begum",
                "email": "sharmin@example.com",
                "password_hash": hash_password("Patient@123"),
                "role": "user",
                "status": "active",
            },
        ]

        for account in sample_accounts:
            existing = await self.account_repository.get_by_email(account["email"])
            if existing is None:
                await self.account_repository.create(account)

    async def _ensure_sample_providers(self) -> None:
        sample_providers = [
            {
                "full_name": "Dr. Nabila Rahman",
                "email": "nabila@meditreat.com",
                "phone": "01710000000",
                "role": "doctor",
            },
            {
                "full_name": "Maya Akter",
                "email": "maya@meditreat.com",
                "phone": "01710000001",
                "role": "helper",
            },
        ]

        for provider in sample_providers:
            existing = await self.provider_repository.get_by_email(provider["email"])
            if existing is None:
                await self.provider_repository.create(provider)

    async def _ensure_sample_requests(self) -> None:
        existing_requests = await self.care_request_repository.list_all()
        if existing_requests:
            return

        sample_requests = [
            {
                "patient_name": "Sharmin Begum",
                "care_type": "Post-surgery home care",
                "offered_budget": 4500,
                "preferred_time": "2026-04-18 10:00 AM",
                "duration_hours": 3,
                "condition_note": "Needs follow-up support after orthopedic procedure.",
                "location_text": "Banani, Dhaka",
            },
            {
                "patient_name": "Mahmudul Karim",
                "care_type": "Wound dressing follow-up",
                "offered_budget": 3800,
                "preferred_time": "2026-04-18 04:30 PM",
                "duration_hours": 2,
                "condition_note": "Daily dressing support requested.",
                "location_text": "Dhanmondi, Dhaka",
            },
        ]

        for request in sample_requests:
            await self.care_request_repository.create(request)
