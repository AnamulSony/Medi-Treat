from datetime import datetime, timezone
from typing import Any

from app.core.database import get_database


def _parse_review(document: dict[str, Any] | None) -> dict[str, Any] | None:
    if document is None:
        return None

    parsed = dict(document)
    parsed["id"] = str(parsed.pop("_id"))
    return parsed


class ReviewRepository:
    collection_name = "reviews"

    def __init__(self) -> None:
        self.collection = get_database()[self.collection_name]

    async def create(self, payload: dict[str, Any]) -> dict[str, Any]:
        now = datetime.now(timezone.utc)
        document = {
            "care_request_id": payload["care_request_id"],
            "rating": payload["rating"],
            "comment": payload.get("comment"),
            "created_at": now,
        }
        result = await self.collection.insert_one(document)
        document["_id"] = result.inserted_id
        return _parse_review(document) or {}

    async def get_by_care_request_id(self, care_request_id: str) -> dict[str, Any] | None:
        document = await self.collection.find_one({"care_request_id": care_request_id})
        return _parse_review(document)

