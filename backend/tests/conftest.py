import os
import tempfile
from pathlib import Path

_tmp = Path(tempfile.mkdtemp()) / "test.db"
os.environ["DATABASE_URL"] = f"sqlite+aiosqlite:///{_tmp.as_posix()}"
os.environ["LLM_PROVIDER"] = "mock"
os.environ["LLM_API_KEY"] = ""
os.environ["LLM_FALLBACK_API_KEY"] = ""

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


@pytest.fixture(autouse=True)
def _reset_rate_limits():
    # Every test client request comes from the same address; rate limits are tested
    # explicitly in test_hardening.py.
    from app.core.rate_limit import limiter

    limiter.reset()
    yield
    limiter.reset()


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture()
def chat(client):
    session_id = client.post("/api/v1/chat/sessions").json()["session_id"]

    def send(content: str) -> dict:
        r = client.post(f"/api/v1/chat/sessions/{session_id}/messages", json={"content": content})
        assert r.status_code == 200, r.text
        return r.json()

    return send
