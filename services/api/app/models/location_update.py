from pydantic import BaseModel


class LocationUpdateModel(BaseModel):
    assignment_id: str
    latitude: float
    longitude: float
