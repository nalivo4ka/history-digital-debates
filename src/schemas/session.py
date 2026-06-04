from datetime import datetime
from pydantic import BaseModel


class CreateDebateRequest(BaseModel):
    char1_id: int
    char2_id: int
    initial_topic: str


class CreateDebateResponse(BaseModel):
    session_id: str


class DebateHistoryItem(BaseModel):
    session_id: str
    title: str
    topic: str
    char1_name: str
    char2_name: str
    last_message_date: datetime | None


class RenameDebateRequest(BaseModel):
    title: str
