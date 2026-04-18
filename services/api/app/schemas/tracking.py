from datetime import datetime

from pydantic import BaseModel, Field


class LocationUpdateCreate(BaseModel):
    provider_id: str
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    accuracy_meters: float | None = Field(default=None, ge=0)


class LocationUpdateResponse(BaseModel):
    id: str
    assignment_id: str
    provider_id: str
    latitude: float
    longitude: float
    accuracy_meters: float | None = None
    created_at: datetime

