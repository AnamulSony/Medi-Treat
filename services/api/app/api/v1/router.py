from fastapi import APIRouter

from app.api.v1.endpoints import admin, auth, care_requests, health, homepage, payments, providers, reviews, tracking

api_router = APIRouter()
api_router.include_router(health.router, prefix="/health", tags=["health"])
api_router.include_router(homepage.router, prefix="/homepage-media", tags=["homepage-media"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(care_requests.router, prefix="/care-requests", tags=["care-requests"])
api_router.include_router(providers.router, prefix="/providers", tags=["providers"])
api_router.include_router(tracking.router, prefix="/tracking", tags=["tracking"])
api_router.include_router(payments.router, prefix="/payments", tags=["payments"])
api_router.include_router(reviews.router, prefix="/reviews", tags=["reviews"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])
