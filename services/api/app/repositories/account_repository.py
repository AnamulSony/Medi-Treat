from datetime import datetime, timezone
from typing import Any

from bson import ObjectId

from app.core.database import get_database


def _parse_account(document: dict[str, Any] | None) -> dict[str, Any] | None:
    if document is None:
        return None

    parsed = dict(document)
    parsed["id"] = str(parsed.pop("_id"))
    return parsed


class AccountRepository:
    collection_name = "accounts"

    def __init__(self) -> None:
        self.collection = get_database()[self.collection_name]

    async def create(self, payload: dict[str, Any]) -> dict[str, Any]:
        now = datetime.now(timezone.utc)
        email = payload.get("email")
        document = {
            "full_name": payload["full_name"],
            "email": email.lower() if isinstance(email, str) else None,
            "phone": payload.get("phone"),
            "password_hash": payload["password_hash"],
            "role": payload["role"],
            "status": payload.get("status", "active"),
            "created_at": now,
            "updated_at": now,
        }
        result = await self.collection.insert_one(document)
        document["_id"] = result.inserted_id
        return _parse_account(document) or {}

    async def get_by_email(self, email: str) -> dict[str, Any] | None:
        document = await self.collection.find_one({"email": email.lower()})
        return _parse_account(document)

    async def get_by_phone(self, phone: str) -> dict[str, Any] | None:
        document = await self.collection.find_one({"phone": phone})
        return _parse_account(document)

    async def get_by_id(self, account_id: str) -> dict[str, Any] | None:
        if not ObjectId.is_valid(account_id):
            return None
        document = await self.collection.find_one({"_id": ObjectId(account_id)})
        return _parse_account(document)

    async def list_all(self) -> list[dict[str, Any]]:
        documents = await self.collection.find({}).sort("created_at", -1).to_list(length=None)
        return [_parse_account(document) for document in documents if document is not None]

    async def update_role(self, account_id: str, role: str) -> dict[str, Any] | None:
        if not ObjectId.is_valid(account_id):
            return None

        await self.collection.update_one(
            {"_id": ObjectId(account_id)},
            {
                "$set": {
                    "role": role,
                    "updated_at": datetime.now(timezone.utc),
                }
            },
        )
        return await self.get_by_id(account_id)

    async def delete_by_id(self, account_id: str) -> bool:
        if not ObjectId.is_valid(account_id):
            return False

        result = await self.collection.delete_one({"_id": ObjectId(account_id)})
        return result.deleted_count > 0

    async def update_fields(self, account_id: str, payload: dict[str, Any]) -> dict[str, Any] | None:
        if not ObjectId.is_valid(account_id):
            return None

        update_fields = dict(payload)
        if "email" in update_fields and update_fields["email"] is not None:
            update_fields["email"] = update_fields["email"].lower()
        update_fields["updated_at"] = datetime.now(timezone.utc)

        await self.collection.update_one(
            {"_id": ObjectId(account_id)},
            {"$set": update_fields},
        )
        return await self.get_by_id(account_id)
