from typing import Literal

from pydantic import BaseModel, Field, field_validator


class CreateSessionResponse(BaseModel):
    session_id: str
    user_id: str


class SendMessageRequest(BaseModel):
    content: str = Field(min_length=1, max_length=2000)
    language: Literal["en", "hi", "te"] = "en"

    @field_validator("content")
    @classmethod
    def not_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("content must not be blank")
        return value


class Citation(BaseModel):
    marker: str  # "S1"
    act_title: str
    label: str  # "Article 21, Constitution of India"
    heading: str | None
    text: str  # full official text of the provision
    quote: str | None = None  # the exact words the answer relies on, checked against `text`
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
    # "ai_explanation": model-written text, citations and claims checked;
    # "official_quotation": the sources quoted directly; "decline": no answer given.
    answer_mode: Literal["ai_explanation", "official_quotation", "decline"] = "decline"
    created_at: str
    citations: list[Citation] = []
    urgency: str = "none"
    law_as_of: str | None = None
    language: str = "en"


class FeedbackRequest(BaseModel):
    session_id: str = Field(min_length=1, max_length=64)
    kind: Literal["helpful", "not_helpful", "incorrect_citation", "incorrect_explanation"]
