from pydantic import BaseModel


class ComplaintModel(BaseModel):
    care_request_id: str
    message: str
