from app.repositories.homepage_repository import HomepageRepository
from app.schemas.homepage import HomepageMediaResponse, HomepageMediaUpdateRequest


DEFAULT_HOMEPAGE_MEDIA = {
    "hero_media": [
        {
            "type": "video",
            "src": "https://assets.mixkit.co/videos/4834/4834-720.mp4",
            "poster": "https://assets.mixkit.co/videos/4834/4834-thumb-720-0.jpg",
        },
        {
            "type": "image",
            "src": "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=80",
            "poster": None,
        },
        {
            "type": "image",
            "src": "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80",
            "poster": None,
        },
    ],
    "service_images": [
        {
            "id": "post-operative-home-visits",
            "src": "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "id": "wound-dressing-care",
            "src": "https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "id": "mobility-assistance",
            "src": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "id": "vital-sign-monitoring",
            "src": "https://images.unsplash.com/photo-1580281657527-47f249e8f4df?auto=format&fit=crop&w=1200&q=80",
        },
        {
            "id": "medication-guidance",
            "src": "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=1200&q=80",
        },
    ],
    "trust_images": [
        {
            "id": "request-care-with-clarity",
            "src": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80",
        },
        {
            "id": "care-delivered-at-home",
            "src": "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80",
        },
    ],
}


class HomepageService:
    def __init__(self, repository: HomepageRepository | None = None) -> None:
        self.repository = repository or HomepageRepository()

    async def get_homepage_media(self) -> HomepageMediaResponse:
        document = await self.repository.ensure_default(DEFAULT_HOMEPAGE_MEDIA)
        return HomepageMediaResponse.model_validate(document)

    async def update_homepage_media(self, payload: HomepageMediaUpdateRequest) -> HomepageMediaResponse:
        document = await self.repository.upsert(payload.model_dump())
        return HomepageMediaResponse.model_validate(document)
