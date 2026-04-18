from fastapi import HTTPException, status

from app.repositories.assignment_repository import AssignmentRepository
from app.repositories.care_request_repository import CareRequestRepository
from app.repositories.provider_repository import ProviderRepository
from app.schemas.assignment import (
    AssignmentAdminUpdateRequest,
    AssignmentStatusUpdateRequest,
    AssignmentCreate,
    AssignmentResponse,
    ProviderAssignmentActionRequest,
)


class AssignmentService:
    creatable_request_statuses = {"approved", "assigned", "on_the_way", "arrived", "in_service"}
    allowed_status_transitions = {
        "accepted": {"on_the_way", "cancelled"},
        "on_the_way": {"arrived", "cancelled"},
        "arrived": {"in_service", "cancelled"},
        "in_service": {"completed", "cancelled"},
    }

    def __init__(
        self,
        assignment_repository: AssignmentRepository | None = None,
        care_request_repository: CareRequestRepository | None = None,
        provider_repository: ProviderRepository | None = None,
    ) -> None:
        self.assignment_repository = assignment_repository or AssignmentRepository()
        self.care_request_repository = care_request_repository or CareRequestRepository()
        self.provider_repository = provider_repository or ProviderRepository()

    async def create_assignment(self, payload: AssignmentCreate) -> AssignmentResponse:
        care_request = await self.care_request_repository.get_by_id(payload.care_request_id)
        if care_request is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Care request not found")
        if care_request["status"] not in self.creatable_request_statuses:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Only active approved requests can be assigned",
            )

        doctor = await self.provider_repository.get_by_id(payload.doctor_id)
        helper = await self.provider_repository.get_by_id(payload.helper_id)
        if doctor is None or helper is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assigned provider not found")
        if doctor["role"] != "doctor":
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="doctor_id must belong to a doctor")
        if helper["role"] != "helper":
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="helper_id must belong to a helper")

        initial_assignment_status = "assigned" if care_request["status"] == "approved" else care_request["status"]
        document = await self.assignment_repository.create(
            {
                **payload.model_dump(),
                "assignment_status": initial_assignment_status,
            }
        )
        if care_request["status"] == "approved":
            await self.care_request_repository.update_status(payload.care_request_id, "assigned")
        return AssignmentResponse.model_validate(document)

    async def update_assignment(
        self,
        assignment_id: str,
        payload: AssignmentAdminUpdateRequest,
    ) -> AssignmentResponse:
        assignment = await self.assignment_repository.get_by_id(assignment_id)
        if assignment is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignment not found")

        doctor = await self.provider_repository.get_by_id(payload.doctor_id)
        helper = await self.provider_repository.get_by_id(payload.helper_id)
        if doctor is None or helper is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assigned provider not found")
        if doctor["role"] != "doctor":
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="doctor_id must belong to a doctor")
        if helper["role"] != "helper":
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="helper_id must belong to a helper")

        updated_assignment = await self.assignment_repository.update_team(
            assignment_id,
            doctor_id=payload.doctor_id,
            helper_id=payload.helper_id,
            admin_note=payload.admin_note,
            assignment_status="assigned",
        )
        if updated_assignment is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignment not found")

        await self.care_request_repository.update_status(assignment["care_request_id"], "assigned")
        return AssignmentResponse.model_validate(updated_assignment)

    async def provider_response(
        self,
        assignment_id: str,
        payload: ProviderAssignmentActionRequest,
    ) -> AssignmentResponse:
        assignment = await self.assignment_repository.get_by_id(assignment_id)
        if assignment is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignment not found")
        if assignment["assignment_status"] not in {"assigned", "partially_accepted"}:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Assignment is not waiting for provider action",
            )

        if payload.provider_id == assignment["doctor_id"]:
            doctor_status = payload.decision
            helper_status = assignment["helper_status"]
            doctor_rejection_reason = payload.rejection_reason if payload.decision == "rejected" else None
            helper_rejection_reason = assignment.get("helper_rejection_reason")
        elif payload.provider_id == assignment["helper_id"]:
            doctor_status = assignment["doctor_status"]
            helper_status = payload.decision
            doctor_rejection_reason = assignment.get("doctor_rejection_reason")
            helper_rejection_reason = payload.rejection_reason if payload.decision == "rejected" else None
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Provider is not part of this assignment",
            )

        if doctor_status == "rejected" or helper_status == "rejected":
            assignment_status = "rejected"
            care_request_status = "approved"
        elif doctor_status == "accepted" and helper_status == "accepted":
            assignment_status = "accepted"
            care_request_status = "assigned"
        else:
            assignment_status = "partially_accepted"
            care_request_status = "assigned"

        updated_assignment = await self.assignment_repository.update_provider_response(
            assignment_id,
            doctor_status=doctor_status,
            helper_status=helper_status,
            assignment_status=assignment_status,
            doctor_rejection_reason=doctor_rejection_reason,
            helper_rejection_reason=helper_rejection_reason,
        )
        if updated_assignment is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignment not found")

        if assignment_status in {"accepted", "rejected"}:
            updated_assignment = await self.assignment_repository.update_assignment_status(
                assignment_id,
                assignment_status=assignment_status,
                updated_by=payload.provider_id,
                note=payload.rejection_reason,
            )
            if updated_assignment is None:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignment not found")

        await self.care_request_repository.update_status(assignment["care_request_id"], care_request_status)
        return AssignmentResponse.model_validate(updated_assignment)

    async def update_service_status(
        self,
        assignment_id: str,
        payload: AssignmentStatusUpdateRequest,
    ) -> AssignmentResponse:
        assignment = await self.assignment_repository.get_by_id(assignment_id)
        if assignment is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignment not found")

        if payload.provider_id not in {assignment["doctor_id"], assignment["helper_id"]}:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Provider is not part of this assignment",
            )

        current_status = assignment["assignment_status"]
        allowed_next_statuses = self.allowed_status_transitions.get(current_status, set())
        if payload.status not in allowed_next_statuses:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Cannot move assignment from {current_status} to {payload.status}",
            )

        updated_assignment = await self.assignment_repository.update_assignment_status(
            assignment_id,
            assignment_status=payload.status,
            updated_by=payload.provider_id,
            note=payload.note,
        )
        if updated_assignment is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignment not found")

        care_request_status = "cancelled" if payload.status == "cancelled" else payload.status
        await self.care_request_repository.update_status(assignment["care_request_id"], care_request_status)
        return AssignmentResponse.model_validate(updated_assignment)
