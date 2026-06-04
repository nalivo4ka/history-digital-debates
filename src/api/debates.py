from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from src.core.database import get_db
from src.core.security import get_current_user
from src.models.user import User
from src.schemas.message import MessageResponse, UserMessageRequest
from src.schemas.session import CreateDebateRequest, CreateDebateResponse, DebateHistoryItem, RenameDebateRequest
from src.services import debate_service

router = APIRouter()


@router.post("/create", response_model=CreateDebateResponse)
def create_debate(
    request: CreateDebateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CreateDebateResponse:
    return debate_service.create_debate_session(
        db, current_user.id, request.char1_id, request.char2_id, request.initial_topic,
    )


@router.get("/history", response_model=list[DebateHistoryItem])
def get_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[DebateHistoryItem]:
    return debate_service.get_user_debate_history(db, current_user.id)


@router.get("/{session_id}/messages", response_model=list[MessageResponse])
def get_messages(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[MessageResponse]:
    return debate_service.get_session_messages(db, session_id, current_user.id)


@router.post("/{session_id}/next-turn", response_model=MessageResponse)
def next_turn(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MessageResponse:
    return debate_service.process_next_turn(db, session_id, current_user.id)


@router.post("/{session_id}/user-message", response_model=MessageResponse)
def user_message(
    session_id: str,
    request: UserMessageRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MessageResponse:
    return debate_service.add_user_message(db, session_id, current_user.id, request.content)


@router.patch("/{session_id}", response_model=DebateHistoryItem)
def rename_debate(
    session_id: str,
    request: RenameDebateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DebateHistoryItem:
    return debate_service.rename_session(db, session_id, current_user.id, request.title)


@router.delete("/{session_id}", status_code=204)
def delete_debate(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    debate_service.delete_session(db, session_id, current_user.id)
    return Response(status_code=204)
