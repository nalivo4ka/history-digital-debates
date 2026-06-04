from datetime import datetime, timezone

from sqlalchemy.orm import Session

from src.core.config import settings
from src.core.content_filter import sanitize
from src.exceptions import CharacterNotFoundException, SessionNotFoundException
from src.models.character import Character
from src.models.debate_session import TURN_CHAR1, TURN_CHAR2, DebateSession
from src.models.message import Message
from src.schemas.message import ArbitrationResult, MessageResponse
from src.schemas.session import CreateDebateResponse, DebateHistoryItem, RenameDebateRequest
from src.services.arbitrator_service import run_arbitrator
from src.services.llm_service import generate_response
from src.services.summarizer_service import generate_summary

HISTORY_WINDOW = 20
MESSAGES_TO_KEEP = 5


def create_debate_session(
    db: Session,
    user_id: int,
    char1_id: int,
    char2_id: int,
    initial_topic: str,
) -> CreateDebateResponse:
    char1 = db.query(Character).filter(Character.id == char1_id, Character.is_active.is_(True)).first()
    char2 = db.query(Character).filter(Character.id == char2_id, Character.is_active.is_(True)).first()

    if not char1:
        raise CharacterNotFoundException(char1_id)
    if not char2:
        raise CharacterNotFoundException(char2_id)

    session = DebateSession(
        user_id=user_id,
        char1_id=char1_id,
        char2_id=char2_id,
        initial_topic=initial_topic,
        current_turn=TURN_CHAR1,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return CreateDebateResponse(session_id=session.id)


def get_session_or_raise(db: Session, session_id: str, user_id: int | None = None) -> DebateSession:
    session = db.query(DebateSession).filter(DebateSession.id == session_id).first()
    if not session or (user_id is not None and session.user_id != user_id):
        raise SessionNotFoundException(session_id)
    return session


def assemble_context(session: DebateSession, character: Character) -> tuple[str, str]:
    """Returns (system_instructions, debate_context) for the LLM."""
    all_messages = session.messages

    if session.current_summary:
        recent_messages = all_messages[-MESSAGES_TO_KEEP:]
    else:
        recent_messages = all_messages[-HISTORY_WINDOW:] if len(all_messages) > HISTORY_WINDOW else all_messages

    history_lines = [f"[{m.sender_role.upper()}]: {sanitize(m.content)}" for m in recent_messages]
    history_text = "\n".join(history_lines)

    summary_section = (
        f"ИСТОРИЯ СПОРА ДО ЭТОГО МОМЕНТА:\n{session.current_summary}\n\n"
        if session.current_summary
        else ""
    )

    is_first_turn = not recent_messages
    opening = (
        "Ты участвуешь в учебной дискуссии. Открой дебаты — выскажи свою позицию по теме.\n"
        if is_first_turn
        else "Продолжи дискуссию — ответь на последнюю реплику оппонента.\n"
    )

    debate_context = (
        f"{opening}"
        f"{summary_section}"
        f"ТЕМА ДИСКУССИИ: {session.initial_topic}\n\n"
        f"ИСТОРИЯ ДИАЛОГА:\n{history_text}\n\n"
        f"Твоя реплика (от первого лица, кратко):"
    )

    return character.system_prompt, debate_context


def _build_message_response(msg: Message, sender_name: str) -> MessageResponse:
    return MessageResponse(
        id=msg.id,
        role=msg.sender_role,
        sender_name=sender_name,
        content=msg.content,
        timestamp=msg.timestamp,
        arbitration=ArbitrationResult(
            is_error=msg.is_historical_error,
            comment=msg.judge_comment,
        ),
    )


def process_next_turn(db: Session, session_id: str, user_id: int) -> MessageResponse:
    session = get_session_or_raise(db, session_id, user_id)

    current_role = session.current_turn
    character = session.char1 if current_role == TURN_CHAR1 else session.char2

    instructions, debate_context = assemble_context(session, character)
    response_content = generate_response(current_role, instructions, debate_context)
    arbitration = run_arbitrator(
        content=response_content,
        full_name=character.full_name,
        era=character.era,
        context_summary=character.context_summary,
        forbidden_knowledge=character.forbidden_knowledge,
    )

    msg = Message(
        session_id=session_id,
        sender_role=current_role,
        content=response_content,
        is_historical_error=arbitration.is_error,
        judge_comment=arbitration.comment,
    )
    db.add(msg)

    session.current_turn = TURN_CHAR2 if current_role == TURN_CHAR1 else TURN_CHAR1
    session.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(msg)

    _summarize_if_needed(db, session)

    return _build_message_response(msg, character.full_name)


def add_user_message(db: Session, session_id: str, user_id: int, content: str) -> MessageResponse:
    session = get_session_or_raise(db, session_id, user_id)

    msg = Message(
        session_id=session_id,
        sender_role="user",
        content=content,
        is_historical_error=False,
        judge_comment=None,
    )
    db.add(msg)

    session.current_turn = TURN_CHAR1
    session.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(msg)

    return _build_message_response(msg, "Модератор")


def get_session_messages(db: Session, session_id: str, user_id: int) -> list[MessageResponse]:
    session = get_session_or_raise(db, session_id, user_id)

    result = []
    for msg in session.messages:
        if msg.sender_role == TURN_CHAR1:
            sender_name = session.char1.full_name
        elif msg.sender_role == TURN_CHAR2:
            sender_name = session.char2.full_name
        else:
            sender_name = "Модератор"
        result.append(_build_message_response(msg, sender_name))

    return result


def get_user_debate_history(db: Session, user_id: int) -> list[DebateHistoryItem]:
    sessions = (
        db.query(DebateSession)
        .filter(DebateSession.user_id == user_id)
        .order_by(DebateSession.updated_at.desc())
        .all()
    )
    return [
        DebateHistoryItem(
            session_id=s.id,
            title=s.title or s.initial_topic,
            topic=s.initial_topic,
            char1_name=s.char1.full_name,
            char2_name=s.char2.full_name,
            last_message_date=s.updated_at,
        )
        for s in sessions
    ]


def rename_session(db: Session, session_id: str, user_id: int, title: str) -> DebateHistoryItem:
    session = get_session_or_raise(db, session_id, user_id)
    session.title = title.strip()
    db.commit()
    db.refresh(session)
    return DebateHistoryItem(
        session_id=session.id,
        title=session.title or session.initial_topic,
        topic=session.initial_topic,
        char1_name=session.char1.full_name,
        char2_name=session.char2.full_name,
        last_message_date=session.updated_at,
    )


def delete_session(db: Session, session_id: str, user_id: int) -> None:
    session = get_session_or_raise(db, session_id, user_id)
    db.delete(session)
    db.commit()


def _summarize_if_needed(db: Session, session: DebateSession) -> None:
    messages = session.messages
    if len(messages) <= settings.summary_threshold:
        return

    messages_to_compress = messages[:-MESSAGES_TO_KEEP]
    if not messages_to_compress:
        return

    messages_text = "\n".join(
        f"[{m.sender_role.upper()}]: {m.content}" for m in messages_to_compress
    )
    session.current_summary = generate_summary(messages_text, session.initial_topic)
    db.commit()
