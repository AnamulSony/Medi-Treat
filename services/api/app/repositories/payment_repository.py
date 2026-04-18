from datetime import datetime, timezone
from decimal import Decimal
from typing import Any

from bson import ObjectId
from pymongo import ReturnDocument

from app.core.database import get_database


def _serialize_decimal(value: Decimal) -> str:
    return str(value)


def _parse_payment(document: dict[str, Any] | None) -> dict[str, Any] | None:
    if document is None:
        return None

    parsed = dict(document)
    parsed["id"] = str(parsed.pop("_id"))
    parsed["amount"] = Decimal(parsed["amount"])
    return parsed


class PaymentRepository:
    collection_name = "payments"

    def __init__(self) -> None:
        self.collection = get_database()[self.collection_name]

    async def create(
        self,
        *,
        care_request_id: str,
        amount: Decimal,
        method: str,
    ) -> dict[str, Any]:
        now = datetime.now(timezone.utc)
        document = {
            "care_request_id": care_request_id,
            "amount": _serialize_decimal(amount),
            "method": method,
            "status": "pending",
            "transaction_reference": None,
            "paid_at": None,
            "created_at": now,
            "updated_at": now,
        }
        result = await self.collection.insert_one(document)
        document["_id"] = result.inserted_id
        return _parse_payment(document) or {}

    async def get_by_care_request_id(self, care_request_id: str) -> dict[str, Any] | None:
        document = await self.collection.find_one({"care_request_id": care_request_id})
        return _parse_payment(document)

    async def confirm(
        self,
        care_request_id: str,
        *,
        method: str,
        transaction_reference: str | None,
    ) -> dict[str, Any] | None:
        now = datetime.now(timezone.utc)
        document = await self.collection.find_one_and_update(
            {"care_request_id": care_request_id},
            {
                "$set": {
                    "status": "paid",
                    "method": method,
                    "transaction_reference": transaction_reference,
                    "paid_at": now,
                    "updated_at": now,
                }
            },
            return_document=ReturnDocument.AFTER,
        )
        return _parse_payment(document)

