from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from src.core.database import get_db
from src.models.character import Character
from src.schemas.character import CharacterResponse

router = APIRouter()


@router.get("", response_model=list[CharacterResponse])
def list_characters(db: Session = Depends(get_db)) -> list[Character]:
    return db.query(Character).filter(Character.is_active.is_(True)).all()
