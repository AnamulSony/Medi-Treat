from datetime import datetime, timezone
from typing import Any

from bson import ObjectId

from app.core.database import get_database


def _parse_provider(document: dict[str, Any] | None) -> dict[str, Any] | None:
    if document is None:
        return None

    parsed = dict(document)
    parsed["id"] = str(parsed.pop("_id"))
    return parsed


class ProviderRepository:
    collection_name = "providers"

    def __init__(self) -> None:
        self.collection = get_database()[self.collection_name]

    async def create(self, payload: dict[str, Any]) -> dict[str, Any]:
        now = datetime.now(timezone.utc)
        document = {
            "full_name": payload["full_name"],
            "email": payload["email"],
            "phone": payload["phone"],
            "role": payload["role"],
            "verification_status": "pending",
            "availability_status": "offline",
            "created_at": now,
            "updated_at": now,
        }
        result = await self.collection.insert_one(document)
        document["_id"] = result.inserted_id
        return _parse_provider(document) or {}

    async def get_by_id(self, provider_id: str) -> dict[str, Any] | None:
        if not ObjectId.is_valid(provider_id):
            return None
        document = await self.collection.find_one({"_id": ObjectId(provider_id)})
        return _parse_provider(document)

    async def get_by_email(self, email: str) -> dict[str, Any] | None:
        document = await self.collection.find_one({"email": email.lower()})
        return _parse_provider(document)

    async def list_all(self) -> list[dict[str, Any]]:
        documents = await self.collection.find({}).sort("created_at", -1).to_list(length=None)
        return [_parse_provider(document) for document in documents if document is not None]
