from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, model_validator


class HomepageHeroMediaItem(BaseModel):
    type: Literal["image", "video"]
    src: str = Field(min_length=1)
    poster: str | None = None

    @model_validator(mode="after")
    def validate_video_poster(self) -> "HomepageHeroMediaItem":
        if self.type == "video" and not self.poster:
            raise ValueError("poster is required for video media")
        if self.type == "image":
            self.poster = None
        return self


class HomepageImageSlot(BaseModel):
    id: str = Field(min_length=1)
    src: str = Field(min_length=1)


class HomepageMediaResponse(BaseModel):
    hero_media: list[HomepageHeroMediaItem]
    service_images: list[HomepageImageSlot]
    trust_images: list[HomepageImageSlot]
    updated_at: datetime


class HomepageMediaUpdateRequest(BaseModel):
    hero_media: list[HomepageHeroMediaItem]
    service_images: list[HomepageImageSlot]
    trust_images: list[HomepageImageSlot]

    @model_validator(mode="after")
    def validate_slot_counts(self) -> "HomepageMediaUpdateRequest":
        if len(self.hero_media) != 3:
            raise ValueError("hero_media must contain exactly 3 items")
        if len(self.service_images) != 5:
            raise ValueError("service_images must contain exactly 5 items")
        if len(self.trust_images) != 2:
            raise ValueError("trust_images must contain exactly 2 items")
        return self
