from fastapi import APIRouter

from app.schemas.homepage import HomepageMediaResponse
from app.services.homepage_service import HomepageService

router = APIRouter()
service = HomepageService()


@router.get("", response_model=HomepageMediaResponse)
async def get_homepage_media() -> HomepageMediaResponse:
    return await service.get_homepage_media()
