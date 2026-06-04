from sqlalchemy import Column, Integer, String, Text, Boolean
from src.core.database import Base


class Character(Base):
    __tablename__ = "characters"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    era = Column(String(50), nullable=False)
    system_prompt = Column(Text, nullable=False)
    bio_short = Column(Text, nullable=True)
    portrait_url = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    context_summary = Column(Text, nullable=True)
    forbidden_knowledge = Column(Text, nullable=True)
