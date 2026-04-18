from fastapi import HTTPException, status

from app.repositories.care_request_repository import CareRequestRepository
from app.repositories.payment_repository import PaymentRepository
from app.schemas.payment import PaymentConfirm, PaymentCreate, PaymentResponse


class PaymentService:
    def __init__(
        self,
        payment_repository: PaymentRepository | None = None,
        care_request_repository: CareRequestRepository | None = None,
    ) -> None:
        self.payment_repository = payment_repository or PaymentRepository()
        self.care_request_repository = care_request_repository or CareRequestRepository()

    async def create_payment(self, payload: PaymentCreate) -> PaymentResponse:
        existing_payment = await self.payment_repository.get_by_care_request_id(payload.care_request_id)
        if existing_payment is not None:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Payment already exists")

        care_request = await self.care_request_repository.get_by_id(payload.care_request_id)
        if care_request is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Care request not found")

        amount = payload.amount or care_request.get("final_price")
        if amount is None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Payment amount is not available until final pricing is set",
            )

        document = await self.payment_repository.create(
            care_request_id=payload.care_request_id,
            amount=amount,
            method=payload.method,
        )
        return PaymentResponse.model_validate(document)

    async def confirm_payment(self, care_request_id: str, payload: PaymentConfirm) -> PaymentResponse:
        care_request = await self.care_request_repository.get_by_id(care_request_id)
        if care_request is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Care request not found")
        if care_request["status"] != "completed":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Payment can only be confirmed after service completion",
            )

        document = await self.payment_repository.confirm(
            care_request_id,
            method=payload.method,
            transaction_reference=payload.transaction_reference,
        )
        if document is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payment not found")
        return PaymentResponse.model_validate(document)

    async def get_payment(self, care_request_id: str) -> PaymentResponse:
        document = await self.payment_repository.get_by_care_request_id(care_request_id)
        if document is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payment not found")
        return PaymentResponse.model_validate(document)
