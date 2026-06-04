from fastapi import APIRouter

from src.api import auth, characters, debates

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["Auth"])
api_router.include_router(characters.router, prefix="/characters", tags=["Characters"])
api_router.include_router(debates.router, prefix="/debates", tags=["Debates"])
