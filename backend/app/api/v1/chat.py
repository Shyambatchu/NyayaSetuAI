import json
import uuid
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.db import get_session
from app.rag.pipeline import PROMPT_VERSION, answer_question
from app.schemas.chat import (
    Citation,
    CreateSessionResponse,
    MessageResponse,
    SendMessageRequest,
)

router = APIRouter()


def _iso(moment: datetime) -> str:
    return moment.strftime("%Y-%m-%dT%H:%M:%S.") + f"{moment.microsecond // 1000:03d}Z"


def _now_iso() -> str:
    return _iso(datetime.now(UTC))


def _now_iso_offset(days: int) -> str:
    return _iso(datetime.now(UTC) + timedelta(days=days))


@router.post("/sessions", response_model=CreateSessionResponse)
async def create_session(session: AsyncSession = Depends(get_session)) -> CreateSessionResponse:
    user_id = str(uuid.uuid4())
    chat_session_id = str(uuid.uuid4())
    guest_expires_at = _now_iso_offset(days=settings.GUEST_EXPIRY_DAYS)

    await session.execute(
        text(
            "INSERT INTO users (id, role, is_guest, guest_expires_at) "
            "VALUES (:id, 'user', 1, :guest_expires_at)"
        ),
        {"id": user_id, "guest_expires_at": guest_expires_at},
    )
    await session.execute(
        text("INSERT INTO chat_sessions (id, user_id, language) VALUES (:id, :user_id, 'en')"),
        {"id": chat_session_id, "user_id": user_id},
    )
    await session.commit()
    return CreateSessionResponse(session_id=chat_session_id, user_id=user_id)


@router.post("/sessions/{session_id}/messages", response_model=MessageResponse)
async def send_message(
    session_id: str,
    body: SendMessageRequest,
    session: AsyncSession = Depends(get_session),
) -> MessageResponse:
    row = (
        await session.execute(
            text("SELECT user_id FROM chat_sessions WHERE id = :id AND deleted_at IS NULL"),
            {"id": session_id},
        )
    ).first()
    if row is None:
        raise HTTPException(status_code=404, detail="session_not_found")
    user_id = row[0]

    history_rows = (
        await session.execute(
            text(
                "SELECT role, content FROM chat_messages WHERE session_id = :id "
                "ORDER BY created_at DESC LIMIT 6"
            ),
            {"id": session_id},
        )
    ).all()
    history = [(r[0], r[1]) for r in reversed(history_rows)]

    await session.execute(
        text(
            "INSERT INTO chat_messages (id, session_id, user_id, role, language, content, created_at) "
            "VALUES (:id, :session_id, :user_id, 'user', :language, :content, :created_at)"
        ),
        {
            "id": str(uuid.uuid4()),
            "session_id": session_id,
            "user_id": user_id,
            "content": body.content,
            "language": body.language,
            "created_at": _now_iso(),
        },
    )

    answer = await answer_question(session, body.content.strip(), history, body.language)

    citations = [
        Citation(
            marker=f"S{n}",
            act_title=p.act_title,
            label=p.label,
            heading=p.heading,
            text=p.text,
            source_url=p.source_url,
            effective_status=p.effective_status,
            validation_status=p.validation_status,
            valid_from=p.valid_from,
            valid_to=p.valid_to,
            last_verified_at=p.last_verified_at,
            replaced_by=p.replaced_by,
        )
        for n in answer.cited
        for p in [answer.passages[n - 1]]
    ]

    assistant_message_id = str(uuid.uuid4())
    created_at = _now_iso()
    await session.execute(
        text(
            "INSERT INTO chat_messages "
            "(id, session_id, user_id, role, language, content, answer_status, structured_answer, "
            " urgency, law_as_of, retrieval_trace, prompt_version, llm_provider, llm_model, "
            " input_tokens, output_tokens, latency_ms, created_at) "
            "VALUES (:id, :session_id, :user_id, 'assistant', :language, :content, :status, :structured, "
            " :urgency, :law_as_of, :trace, :prompt_version, :provider, :model, "
            " :in_tok, :out_tok, :latency, :created_at)"
        ),
        {
            "id": assistant_message_id,
            "session_id": session_id,
            "user_id": user_id,
            "content": answer.content,
            "status": answer.status,
            "language": answer.language,
            "structured": json.dumps({"citations": [c.model_dump() for c in citations]}),
            "urgency": answer.urgency,
            "law_as_of": answer.law_as_of,
            "trace": json.dumps(answer.trace),
            "prompt_version": PROMPT_VERSION,
            "provider": answer.provider,
            "model": answer.model,
            "in_tok": answer.input_tokens,
            "out_tok": answer.output_tokens,
            "latency": answer.latency_ms,
            "created_at": created_at,
        },
    )
    for n in answer.cited:
        p = answer.passages[n - 1]
        await session.execute(
            text(
                "INSERT INTO legal_citations "
                "(id, message_id, marker, chunk_id, section_id, source_id, verification_status) "
                "VALUES (:id, :mid, :marker, :chunk, :section, :source, 'verified')"
            ),
            {
                "id": str(uuid.uuid4()),
                "mid": assistant_message_id,
                "marker": f"S{n}",
                "chunk": p.chunk_id,
                "section": p.section_id,
                "source": p.source_id,
            },
        )
    await session.execute(
        text("UPDATE chat_sessions SET last_message_at = :now WHERE id = :id"),
        {"now": created_at, "id": session_id},
    )
    await session.commit()

    return MessageResponse(
        id=assistant_message_id,
        role="assistant",
        content=answer.content,
        answer_status=answer.status,
        created_at=created_at,
        citations=citations,
        urgency=answer.urgency,
        law_as_of=answer.law_as_of,
        language=answer.language,
    )
