from datetime import datetime, timezone
from typing import Any

from bson import ObjectId

from app.core.database import get_database


def _parse_location(document: dict[str, Any] | None) -> dict[str, Any] | None:
    if document is None:
        return None

    parsed = dict(document)
    parsed["id"] = str(parsed.pop("_id"))
    return parsed


class LocationUpdateRepository:
    collection_name = "location_updates"

    def __init__(self) -> None:
        self.collection = get_database()[self.collection_name]

    async def create(self, payload: dict[str, Any]) -> dict[str, Any]:
        now = datetime.now(timezone.utc)
        document = {
            "assignment_id": payload["assignment_id"],
            "provider_id": payload["provider_id"],
            "latitude": payload["latitude"],
            "longitude": payload["longitude"],
            "accuracy_meters": payload.get("accuracy_meters"),
            "created_at": now,
        }
        result = await self.collection.insert_one(document)
        document["_id"] = result.inserted_id
        return _parse_location(document) or {}

    async def list_by_assignment(self, assignment_id: str, limit: int = 50) -> list[dict[str, Any]]:
        cursor = self.collection.find({"assignment_id": assignment_id}).sort("created_at", -1)
        documents = await cursor.to_list(length=limit)
        parsed_documents: list[dict[str, Any]] = []
        for document in documents:
            parsed = _parse_location(document)
            if parsed is not None:
                parsed_documents.append(parsed)
        return parsed_documents

    async def get_latest_by_assignment(self, assignment_id: str) -> dict[str, Any] | None:
        document = await self.collection.find_one({"assignment_id": assignment_id}, sort=[("created_at", -1)])
        return _parse_location(document)

