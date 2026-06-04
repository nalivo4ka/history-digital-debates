from datetime import datetime
from pydantic import BaseModel


class ArbitrationResult(BaseModel):
    is_error: bool
    comment: str | None


class MessageResponse(BaseModel):
    id: int
    role: str
    sender_name: str
    content: str
    timestamp: datetime
    arbitration: ArbitrationResult


class UserMessageRequest(BaseModel):
    content: str
