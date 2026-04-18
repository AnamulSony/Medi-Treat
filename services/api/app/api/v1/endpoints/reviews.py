from fastapi import APIRouter, status

from app.schemas.review import ReviewCreate, ReviewResponse
from app.services.review_service import ReviewService

router = APIRouter()
service = ReviewService()


@router.post("", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
async def create_review(payload: ReviewCreate) -> ReviewResponse:
    return await service.create_review(payload)


@router.get("/{care_request_id}", response_model=ReviewResponse)
async def get_review(care_request_id: str) -> ReviewResponse:
    return await service.get_review(care_request_id)
