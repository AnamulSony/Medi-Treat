from datetime import datetime, timezone
from typing import Any

from bson import ObjectId
from pymongo import ReturnDocument

from app.core.database import get_database


def _parse_assignment(document: dict[str, Any] | None) -> dict[str, Any] | None:
    if document is None:
        return None

    parsed = dict(document)
    parsed["id"] = str(parsed.pop("_id"))
    return parsed


class AssignmentRepository:
    collection_name = "assignments"

    def __init__(self) -> None:
        self.collection = get_database()[self.collection_name]

    async def create(self, payload: dict[str, Any]) -> dict[str, Any]:
        now = datetime.now(timezone.utc)
        assignment_status = payload.get("assignment_status", "assigned")
        document = {
            "care_request_id": payload["care_request_id"],
            "doctor_id": payload["doctor_id"],
            "helper_id": payload["helper_id"],
            "doctor_status": "pending",
            "helper_status": "pending",
            "assignment_status": assignment_status,
            "admin_note": payload.get("admin_note"),
            "doctor_rejection_reason": None,
            "helper_rejection_reason": None,
            "status_history": [
                {
                    "status": assignment_status,
                    "updated_by": "admin",
                    "note": payload.get("admin_note"),
                    "timestamp": now,
                }
            ],
            "created_at": now,
            "updated_at": now,
        }
        result = await self.collection.insert_one(document)
        document["_id"] = result.inserted_id
        return _parse_assignment(document) or {}

    async def get_by_id(self, assignment_id: str) -> dict[str, Any] | None:
        if not ObjectId.is_valid(assignment_id):
            return None
        document = await self.collection.find_one({"_id": ObjectId(assignment_id)})
        return _parse_assignment(document)

    async def get_by_care_request_id(self, care_request_id: str) -> dict[str, Any] | None:
        document = await self.collection.find_one({"care_request_id": care_request_id})
        return _parse_assignment(document)

    async def update_provider_response(
        self,
        assignment_id: str,
        *,
        doctor_status: str,
        helper_status: str,
        assignment_status: str,
        doctor_rejection_reason: str | None,
        helper_rejection_reason: str | None,
    ) -> dict[str, Any] | None:
        if not ObjectId.is_valid(assignment_id):
            return None

        now = datetime.now(timezone.utc)
        document = await self.collection.find_one_and_update(
            {"_id": ObjectId(assignment_id)},
            {
                "$set": {
                    "doctor_status": doctor_status,
                    "helper_status": helper_status,
                    "assignment_status": assignment_status,
                    "doctor_rejection_reason": doctor_rejection_reason,
                    "helper_rejection_reason": helper_rejection_reason,
                    "updated_at": now,
                }
            },
            return_document=ReturnDocument.AFTER,
        )
        return _parse_assignment(document)

    async def update_assignment_status(
        self,
        assignment_id: str,
        *,
        assignment_status: str,
        updated_by: str,
        note: str | None,
    ) -> dict[str, Any] | None:
        if not ObjectId.is_valid(assignment_id):
            return None

        now = datetime.now(timezone.utc)
        document = await self.collection.find_one_and_update(
            {"_id": ObjectId(assignment_id)},
            {
                "$set": {
                    "assignment_status": assignment_status,
                    "updated_at": now,
                },
                "$push": {
                    "status_history": {
                        "status": assignment_status,
                        "updated_by": updated_by,
                        "note": note,
                        "timestamp": now,
                    }
                },
            },
            return_document=ReturnDocument.AFTER,
        )
        return _parse_assignment(document)

    async def update_team(
        self,
        assignment_id: str,
        *,
        doctor_id: str,
        helper_id: str,
        admin_note: str | None,
        assignment_status: str,
    ) -> dict[str, Any] | None:
        if not ObjectId.is_valid(assignment_id):
            return None

        now = datetime.now(timezone.utc)
        document = await self.collection.find_one_and_update(
            {"_id": ObjectId(assignment_id)},
            {
                "$set": {
                    "doctor_id": doctor_id,
                    "helper_id": helper_id,
                    "doctor_status": "pending",
                    "helper_status": "pending",
                    "assignment_status": assignment_status,
                    "admin_note": admin_note,
                    "doctor_rejection_reason": None,
                    "helper_rejection_reason": None,
                    "updated_at": now,
                },
                "$push": {
                    "status_history": {
                        "status": assignment_status,
                        "updated_by": "admin",
                        "note": admin_note,
                        "timestamp": now,
                    }
                },
            },
            return_document=ReturnDocument.AFTER,
        )
        return _parse_assignment(document)

    async def delete_by_care_request_id(self, care_request_id: str) -> bool:
        result = await self.collection.delete_one({"care_request_id": care_request_id})
        return result.deleted_count > 0
