import uuid
from sqlalchemy import Column, String, Integer, ForeignKey, Text, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from src.core.database import Base

TURN_CHAR1 = "char1"
TURN_CHAR2 = "char2"


class DebateSession(Base):
    __tablename__ = "sessions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    char1_id = Column(Integer, ForeignKey("characters.id"), nullable=False)
    char2_id = Column(Integer, ForeignKey("characters.id"), nullable=False)
    title = Column(Text, nullable=True)
    initial_topic = Column(Text, nullable=False)
    current_turn = Column(String(10), default=TURN_CHAR1, nullable=False)
    current_summary = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="sessions")
    char1 = relationship("Character", foreign_keys=[char1_id])
    char2 = relationship("Character", foreign_keys=[char2_id])
    messages = relationship("Message", back_populates="session", order_by="Message.timestamp", cascade="all, delete-orphan")
