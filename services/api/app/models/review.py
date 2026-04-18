from pydantic import BaseModel, Field


class ReviewModel(BaseModel):
    care_request_id: str
    rating: int = Field(ge=1, le=5)
    comment: str | None = None
