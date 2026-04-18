from datetime import datetime

from pydantic import BaseModel, Field


class ReviewCreate(BaseModel):
    care_request_id: str
    rating: int = Field(ge=1, le=5)
    comment: str | None = None


class ReviewResponse(BaseModel):
    id: str
    care_request_id: str
    rating: int
    comment: str | None = None
    created_at: datetime

