
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine

from app.models import Board, BoardList

from app.routes.boards import router as boards_router
from app.routes.lists import router as lists_router
from app.routes.cards import router as cards_router


# Initialize database tables
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title=settings.APP_NAME,
    description="AI-powered project management application",
    version="1.0.0"
)


# Allow the React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
   allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    settings.FRONTEND_URL,
],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(boards_router)
app.include_router(lists_router)
app.include_router(cards_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to TaskFlow AI",
        "status": "running",
        "application": settings.APP_NAME
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": settings.APP_NAME
    }