import logging

from sqlalchemy.orm import Session

from src.core.character_loader import load_characters
from src.core.database import SessionLocal
from src.models.character import Character
from src.models.user import User

logger = logging.getLogger(__name__)


def seed_initial_data() -> None:
    characters = load_characters()
    db: Session = SessionLocal()
    try:
        if not db.query(User).filter(User.id == 1).first():
            db.add(User(id=1, username="moderator", email="moderator@debates.ru"))
            db.commit()
            logger.info("Created default moderator user")

        for char_data in characters:
            existing = db.query(Character).filter(Character.id == char_data["id"]).first()
            if not existing:
                db.add(Character(**char_data))
                logger.info("Created character: %s", char_data["full_name"])
            else:
                for field, value in char_data.items():
                    setattr(existing, field, value)
                logger.info("Updated character: %s", char_data["full_name"])

        db.commit()
        logger.info("Seeded %d characters", len(characters))
    finally:
        db.close()
