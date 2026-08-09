from fastapi import APIRouter
from app.api.v1.endpoints import health, projects, mcu, upload, validate

api_router = APIRouter()

api_router.include_router(health.router, prefix="/v1", tags=["Health"])
api_router.include_router(projects.router, prefix="/v1", tags=["Projects"])
api_router.include_router(mcu.router, prefix="/v1", tags=["MCU"])
api_router.include_router(upload.router, prefix="/v1", tags=["Upload"])
api_router.include_router(validate.router, prefix="/v1", tags=["Validation"])
