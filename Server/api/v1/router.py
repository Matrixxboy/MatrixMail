from fastapi import APIRouter
from api.v1.endpoints import health, mail

v1_router = APIRouter()

v1_router.include_router(health.router, prefix="/health", tags=["health"])
v1_router.include_router(mail.router, prefix="/mail", tags=["mail"])
