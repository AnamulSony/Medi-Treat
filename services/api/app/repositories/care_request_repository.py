from datetime import datetime, timezone
from decimal import Decimal
from typing import Any

from bson import ObjectId
from pymongo import ReturnDocument

from app.core.database import get_database


def _serialize_decimal(value: Decimal | None) -> str | None:
    if value is None:
        return None
    return str(value)


def _parse_document(document: dict[str, Any] | None) -> dict[str, Any] | None:
    if document is None:
        return None

    parsed = dict(document)
    parsed["id"] = str(parsed.pop("_id"))
    parsed["offered_budget"] = Decimal(parsed["offered_budget"])
    if parsed.get("final_price") is not None:
        parsed["final_price"] = Decimal(parsed["final_price"])
    return parsed


class CareRequestRepository:
    collection_name = "care_requests"

    def __init__(self) -> None:
        self.collection = get_database()[self.collection_name]

    async def create(self, payload: dict[str, Any]) -> dict[str, Any]:
        now = datetime.now(timezone.utc)
        document = {
            "patient_name": payload["patient_name"],
            "patient_account_id": payload.get("patient_account_id"),
            "patient_phone": payload.get("patient_phone"),
            "care_type": payload["care_type"],
            "offered_budget": _serialize_decimal(payload["offered_budget"]),
            "preferred_time": payload["preferred_time"],
            "duration_hours": payload["duration_hours"],
            "condition_note": payload.get("condition_note"),
            "location_text": payload["location_text"],
            "status": "submitted",
            "final_price": None,
            "admin_note": None,
            "created_at": now,
            "updated_at": now,
        }
        result = await self.collection.insert_one(document)
        document["_id"] = result.inserted_id
        return _parse_document(document) or {}

    async def get_by_id(self, care_request_id: str) -> dict[str, Any] | None:
        if not ObjectId.is_valid(care_request_id):
            return None
        document = await self.collection.find_one({"_id": ObjectId(care_request_id)})
        return _parse_document(document)

    async def update_review(
        self,
        care_request_id: str,
        *,
        status: str,
        final_price: Decimal | None,
        admin_note: str | None,
    ) -> dict[str, Any] | None:
        if not ObjectId.is_valid(care_request_id):
            return None

        now = datetime.now(timezone.utc)
        update = {
            "$set": {
                "status": status,
                "final_price": _serialize_decimal(final_price),
                "admin_note": admin_note,
                "updated_at": now,
                "reviewed_at": now,
            }
        }
        document = await self.collection.find_one_and_update(
            {"_id": ObjectId(care_request_id)},
            update,
            return_document=ReturnDocument.AFTER,
        )
        return _parse_document(document)

    async def list_by_status(self, statuses: list[str]) -> list[dict[str, Any]]:
        cursor = self.collection.find({"status": {"$in": statuses}}).sort("created_at", 1)
        documents = await cursor.to_list(length=100)
        parsed_documents: list[dict[str, Any]] = []
        for document in documents:
            parsed = _parse_document(document)
            if parsed is not None:
                parsed_documents.append(parsed)
        return parsed_documents

    async def list_all(self) -> list[dict[str, Any]]:
        cursor = self.collection.find({}).sort("created_at", -1)
        documents = await cursor.to_list(length=100)
        parsed_documents: list[dict[str, Any]] = []
        for document in documents:
            parsed = _parse_document(document)
            if parsed is not None:
                parsed_documents.append(parsed)
        return parsed_documents

    async def list_by_patient_account_id(self, patient_account_id: str) -> list[dict[str, Any]]:
        cursor = self.collection.find({"patient_account_id": patient_account_id}).sort("created_at", -1)
        documents = await cursor.to_list(length=100)
        parsed_documents: list[dict[str, Any]] = []
        for document in documents:
            parsed = _parse_document(document)
            if parsed is not None:
                parsed_documents.append(parsed)
        return parsed_documents

    async def update_status(self, care_request_id: str, status: str) -> dict[str, Any] | None:
        if not ObjectId.is_valid(care_request_id):
            return None

        now = datetime.now(timezone.utc)
        document = await self.collection.find_one_and_update(
            {"_id": ObjectId(care_request_id)},
            {"$set": {"status": status, "updated_at": now}},
            return_document=ReturnDocument.AFTER,
        )
        return _parse_document(document)

    async def update_admin_fields(self, care_request_id: str, payload: dict[str, Any]) -> dict[str, Any] | None:
        if not ObjectId.is_valid(care_request_id):
            return None

        now = datetime.now(timezone.utc)
        set_payload: dict[str, Any] = {"updated_at": now}
        for key, value in payload.items():
            if key in {"offered_budget", "final_price"} and value is not None:
                set_payload[key] = _serialize_decimal(value)
                continue
            set_payload[key] = value

        document = await self.collection.find_one_and_update(
            {"_id": ObjectId(care_request_id)},
            {"$set": set_payload},
            return_document=ReturnDocument.AFTER,
        )
        return _parse_document(document)

    async def delete_by_id(self, care_request_id: str) -> bool:
        if not ObjectId.is_valid(care_request_id):
            return False

        result = await self.collection.delete_one({"_id": ObjectId(care_request_id)})
        return result.deleted_count > 0
