from fastapi import HTTPException, status

from app.repositories.provider_repository import ProviderRepository
from app.schemas.provider import ProviderCreate, ProviderResponse


class ProviderService:
    def __init__(self, repository: ProviderRepository | None = None) -> None:
        self.repository = repository or ProviderRepository()

    async def register_provider(self, payload: ProviderCreate) -> ProviderResponse:
        document = await self.repository.create(payload.model_dump())
        return ProviderResponse.model_validate(document)

    async def get_provider(self, provider_id: str) -> ProviderResponse:
        document = await self.repository.get_by_id(provider_id)
        if document is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Provider not found")
        return ProviderResponse.model_validate(document)

    async def list_providers(self) -> list[ProviderResponse]:
        documents = await self.repository.list_all()
        return [ProviderResponse.model_validate(document) for document in documents]
