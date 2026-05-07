from fastapi import FastAPI  # type: ignore[import-not-found]
from fastapi.middleware.cors import CORSMiddleware  # type: ignore[import-not-found]

from app.core.config import settings
from app.routers.rag import router as rag_router
from app.routers.health import router as health_router

app = FastAPI(title=settings.app_name, version='1.0.0')

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url, '*'] if settings.environment == 'development' else [settings.frontend_url],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(health_router)
app.include_router(rag_router, prefix='/api/rag', tags=['rag'])
