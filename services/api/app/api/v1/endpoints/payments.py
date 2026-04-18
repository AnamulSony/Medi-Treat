from fastapi import APIRouter, status

from app.schemas.payment import PaymentConfirm, PaymentCreate, PaymentResponse
from app.services.payment_service import PaymentService

router = APIRouter()
service = PaymentService()


@router.post("", response_model=PaymentResponse, status_code=status.HTTP_201_CREATED)
async def create_payment(payload: PaymentCreate) -> PaymentResponse:
    return await service.create_payment(payload)


@router.post("/{care_request_id}/confirm", response_model=PaymentResponse)
async def confirm_payment(care_request_id: str, payload: PaymentConfirm) -> PaymentResponse:
    return await service.confirm_payment(care_request_id, payload)


@router.get("/{care_request_id}", response_model=PaymentResponse)
async def get_payment(care_request_id: str) -> PaymentResponse:
    return await service.get_payment(care_request_id)
