from datetime import datetime, timezone
from typing import Any

from app.core.database import get_database


def _parse_homepage(document: dict[str, Any] | None) -> dict[str, Any] | None:
    if document is None:
        return None

    parsed = dict(document)
    parsed.pop("_id", None)
    return parsed


class HomepageRepository:
    collection_name = "site_content"
    document_id = "homepage_media"

    def __init__(self) -> None:
        self.collection = get_database()[self.collection_name]

    async def get(self) -> dict[str, Any] | None:
        document = await self.collection.find_one({"_id": self.document_id})
        return _parse_homepage(document)

    async def ensure_default(self, payload: dict[str, Any]) -> dict[str, Any]:
        existing = await self.get()
        if existing is not None:
            return existing

        now = datetime.now(timezone.utc)
        document = {
            "_id": self.document_id,
            **payload,
            "created_at": now,
            "updated_at": now,
        }
        await self.collection.insert_one(document)
        return _parse_homepage(document) or {}

    async def upsert(self, payload: dict[str, Any]) -> dict[str, Any]:
        now = datetime.now(timezone.utc)
        await self.collection.update_one(
            {"_id": self.document_id},
            {
                "$set": {
                    **payload,
                    "updated_at": now,
                },
                "$setOnInsert": {
                    "created_at": now,
                },
            },
            upsert=True,
        )
        document = await self.collection.find_one({"_id": self.document_id})
        return _parse_homepage(document) or {}
