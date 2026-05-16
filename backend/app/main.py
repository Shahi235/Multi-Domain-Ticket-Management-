from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import Base, engine
from app.routers import tickets


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="Ticket Management API",
        version="1.0.0",
        description="Multi-domain internal ticket management (single admin, no auth).",
        lifespan=lifespan,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(tickets.router)

    @app.get("/health", tags=["health"])
    def health():
        return {"status": "ok"}

    @app.get("/", tags=["health"])
    def root():
        return {
            "service": "ticket-management-api",
            "docs": "/docs",
            "tickets": "/tickets",
            "summary": "/tickets/summary",
        }

    return app


app = create_app()
