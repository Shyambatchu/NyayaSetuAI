from typing import Literal

from pydantic import BaseModel, Field


class CreateSessionResponse(BaseModel):
    session_id: str
    user_id: str


class SendMessageRequest(BaseModel):
    content: str = Field(min_length=1, max_length=2000)
    language: Literal["en", "hi", "te"] = "en"


class Citation(BaseModel):
    marker: str  # "S1"
    act_title: str
    label: str  # "Article 21, Constitution of India"
    heading: str | None
    text: str
    source_url: str
    effective_status: str
    validation_status: str
    valid_from: str
    valid_to: str | None
    last_verified_at: str | None
    replaced_by: str | None


class MessageResponse(BaseModel):
    id: str
    role: str
    content: str
    answer_status: str | None
    created_at: str
    citations: list[Citation] = []
    urgency: str = "none"
    law_as_of: str | None = None
    language: str = "en"
