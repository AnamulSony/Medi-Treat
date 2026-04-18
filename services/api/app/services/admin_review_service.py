from fastapi import HTTPException, status

from app.repositories.care_request_repository import CareRequestRepository
from app.schemas.admin import ReviewActionRequest, ReviewActionResponse, ReviewQueueItem


class AdminReviewService:
    def __init__(self, repository: CareRequestRepository | None = None) -> None:
        self.repository = repository or CareRequestRepository()

    async def review_request(self, payload: ReviewActionRequest) -> ReviewActionResponse:
        care_request = await self.repository.get_by_id(payload.care_request_id)
        if care_request is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Care request not found")

        if care_request["status"] not in {"submitted", "under_review"}:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Care request is not available for review",
            )

        target_status = "approved" if payload.decision == "approved" else "rejected"
        updated = await self.repository.update_review(
            payload.care_request_id,
            status=target_status,
            final_price=payload.final_price,
            admin_note=payload.admin_note,
        )
        if updated is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Care request not found")

        return ReviewActionResponse(
            care_request_id=updated["id"],
            decision=payload.decision,
            status=updated["status"],
            final_price=updated.get("final_price"),
            admin_note=updated.get("admin_note"),
            reviewed_at=updated["updated_at"],
        )

    async def get_review_queue(self) -> list[ReviewQueueItem]:
        queue = await self.repository.list_by_status(["submitted", "under_review"])
        return [ReviewQueueItem.model_validate(item) for item in queue]
