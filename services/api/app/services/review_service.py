from fastapi import HTTPException, status

from app.repositories.care_request_repository import CareRequestRepository
from app.repositories.payment_repository import PaymentRepository
from app.repositories.review_repository import ReviewRepository
from app.schemas.review import ReviewCreate, ReviewResponse


class ReviewService:
    def __init__(
        self,
        review_repository: ReviewRepository | None = None,
        care_request_repository: CareRequestRepository | None = None,
        payment_repository: PaymentRepository | None = None,
    ) -> None:
        self.review_repository = review_repository or ReviewRepository()
        self.care_request_repository = care_request_repository or CareRequestRepository()
        self.payment_repository = payment_repository or PaymentRepository()

    async def create_review(self, payload: ReviewCreate) -> ReviewResponse:
        existing_review = await self.review_repository.get_by_care_request_id(payload.care_request_id)
        if existing_review is not None:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Review already exists")

        care_request = await self.care_request_repository.get_by_id(payload.care_request_id)
        if care_request is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Care request not found")
        if care_request["status"] != "completed":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Review can only be submitted after service completion",
            )

        payment = await self.payment_repository.get_by_care_request_id(payload.care_request_id)
        if payment is None or payment["status"] != "paid":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Review requires a completed payment",
            )

        document = await self.review_repository.create(payload.model_dump())
        return ReviewResponse.model_validate(document)

    async def get_review(self, care_request_id: str) -> ReviewResponse:
        document = await self.review_repository.get_by_care_request_id(care_request_id)
        if document is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Review not found")
        return ReviewResponse.model_validate(document)
