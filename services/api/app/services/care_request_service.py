from fastapi import HTTPException, status

from app.repositories.assignment_repository import AssignmentRepository
from app.repositories.care_request_repository import CareRequestRepository
from app.repositories.location_update_repository import LocationUpdateRepository
from app.repositories.payment_repository import PaymentRepository
from app.repositories.provider_repository import ProviderRepository
from app.repositories.review_repository import ReviewRepository
from app.schemas.care_request import (
    AssignmentSummary,
    CareRequestCreate,
    CareRequestDetailResponse,
    CareRequestResponse,
    PaymentSummary,
    ProviderSummary,
    ReviewSummary,
    TrackingSnapshot,
)
from app.schemas.admin import AdminCareRequestUpdateRequest


class CareRequestService:
    def __init__(
        self,
        repository: CareRequestRepository | None = None,
        assignment_repository: AssignmentRepository | None = None,
        provider_repository: ProviderRepository | None = None,
        payment_repository: PaymentRepository | None = None,
        review_repository: ReviewRepository | None = None,
        location_repository: LocationUpdateRepository | None = None,
    ) -> None:
        self.repository = repository or CareRequestRepository()
        self.assignment_repository = assignment_repository or AssignmentRepository()
        self.provider_repository = provider_repository or ProviderRepository()
        self.payment_repository = payment_repository or PaymentRepository()
        self.review_repository = review_repository or ReviewRepository()
        self.location_repository = location_repository or LocationUpdateRepository()

    async def create_request(
        self,
        payload: CareRequestCreate,
        *,
        patient_account_id: str | None = None,
        patient_phone: str | None = None,
        patient_name: str | None = None,
    ) -> CareRequestResponse:
        data = payload.model_dump()
        if patient_name:
            data["patient_name"] = patient_name
        if patient_account_id:
            data["patient_account_id"] = patient_account_id
        if patient_phone:
            data["patient_phone"] = patient_phone
        document = await self.repository.create(data)
        return CareRequestResponse.model_validate(document)

    async def get_request(self, care_request_id: str) -> CareRequestDetailResponse:
        document = await self.repository.get_by_id(care_request_id)
        if document is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Care request not found")
        return await self._build_detail_response(document)

    async def list_requests(self) -> list[CareRequestDetailResponse]:
        documents = await self.repository.list_all()
        return [await self._build_detail_response(document) for document in documents]

    async def list_requests_for_patient(self, patient_account_id: str) -> list[CareRequestDetailResponse]:
        documents = await self.repository.list_by_patient_account_id(patient_account_id)
        return [await self._build_detail_response(document) for document in documents]

    async def update_request(self, care_request_id: str, payload: AdminCareRequestUpdateRequest) -> CareRequestDetailResponse:
        updated = await self.repository.update_admin_fields(
            care_request_id,
            payload.model_dump(exclude_unset=True),
        )
        if updated is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Care request not found")

        if payload.status is not None:
            assignment = await self.assignment_repository.get_by_care_request_id(care_request_id)
            if assignment is not None:
                synced_assignment_status = self._syncable_assignment_status(payload.status)
                if synced_assignment_status is not None and assignment["assignment_status"] != synced_assignment_status:
                    await self.assignment_repository.update_assignment_status(
                        assignment["id"],
                        assignment_status=synced_assignment_status,
                        updated_by="admin",
                        note=payload.admin_note,
                    )

        return await self._build_detail_response(updated)

    async def delete_request(self, care_request_id: str) -> None:
        deleted = await self.repository.delete_by_id(care_request_id)
        if not deleted:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Care request not found")
        await self.assignment_repository.delete_by_care_request_id(care_request_id)

    async def _build_detail_response(self, care_request: dict) -> CareRequestDetailResponse:
        assignment = await self.assignment_repository.get_by_care_request_id(care_request["id"])
        payment = await self.payment_repository.get_by_care_request_id(care_request["id"])
        review = await self.review_repository.get_by_care_request_id(care_request["id"])

        assignment_summary = None
        assignment_id = None
        if assignment is not None:
            doctor = await self.provider_repository.get_by_id(assignment["doctor_id"])
            helper = await self.provider_repository.get_by_id(assignment["helper_id"])
            latest_location = await self.location_repository.get_latest_by_assignment(assignment["id"])
            assignment_summary = AssignmentSummary(
                id=assignment["id"],
                doctor_status=assignment["doctor_status"],
                helper_status=assignment["helper_status"],
                assignment_status=assignment["assignment_status"],
                admin_note=assignment.get("admin_note"),
                doctor=ProviderSummary.model_validate(
                    doctor
                    or {
                        "id": assignment["doctor_id"],
                        "full_name": "Assigned doctor",
                        "phone": "Unavailable",
                        "role": "doctor",
                        "verification_status": None,
                    }
                ),
                helper=ProviderSummary.model_validate(
                    helper
                    or {
                        "id": assignment["helper_id"],
                        "full_name": "Assigned helper",
                        "phone": "Unavailable",
                        "role": "helper",
                        "verification_status": None,
                    }
                ),
                latest_location=(
                    TrackingSnapshot.model_validate(latest_location) if latest_location is not None else None
                ),
            )
            assignment_id = assignment["id"]

        review_status = "submitted" if review is not None else "pending"
        if care_request["status"] == "rejected":
            review_status = "rejected"

        return CareRequestDetailResponse(
            id=care_request["id"],
            patient_name=care_request["patient_name"],
            care_type=care_request["care_type"],
            offered_budget=care_request["offered_budget"],
            status=care_request["status"],
            patient_visible_status=self._patient_visible_status(care_request["status"], assignment),
            preferred_time=care_request["preferred_time"],
            duration_hours=care_request["duration_hours"],
            condition_note=care_request.get("condition_note"),
            location_text=care_request["location_text"],
            final_price=care_request.get("final_price"),
            admin_note=care_request.get("admin_note"),
            review_status=review_status,
            review_note=care_request.get("admin_note"),
            assignment_id=assignment_id,
            assignment=assignment_summary,
            payment=PaymentSummary.model_validate(payment) if payment is not None else None,
            review=ReviewSummary.model_validate(review) if review is not None else None,
            created_at=care_request["created_at"],
            updated_at=care_request["updated_at"],
        )

    def _patient_visible_status(self, care_request_status: str, assignment: dict | None) -> str:
        if assignment is None:
            return care_request_status

        assignment_status = assignment["assignment_status"]
        if assignment_status in {"accepted", "partially_accepted"}:
            return "assigned"
        if assignment_status == "rejected":
            return "approved"
        if assignment_status in {"assigned", "on_the_way", "arrived", "in_service", "completed", "cancelled"}:
            return assignment_status
        return care_request_status

    def _syncable_assignment_status(self, care_request_status: str) -> str | None:
        if care_request_status in {"assigned", "on_the_way", "arrived", "in_service", "completed", "cancelled"}:
            return care_request_status
        if care_request_status == "approved":
            return "assigned"
        return None
