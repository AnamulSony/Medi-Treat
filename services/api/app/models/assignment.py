from pydantic import BaseModel


class AssignmentModel(BaseModel):
    care_request_id: str
    doctor_id: str
    helper_id: str
    doctor_status: str
    helper_status: str
    assignment_status: str
