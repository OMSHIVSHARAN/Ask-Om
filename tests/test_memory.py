"""Tests for Ask-Om conversation memory across /chat, /chat/stream, and DELETE."""

from unittest.mock import MagicMock, patch

import pytest
from fastapi.testclient import TestClient

from backend.main import app
from backend.memory import ConversationStore, conversation_store

client = TestClient(app)


@pytest.fixture(autouse=True)
def clean_store():
    conversation_store.reset_all()
    yield
    conversation_store.reset_all()


def _mock_completion(content: str) -> MagicMock:
    choice = MagicMock()
    choice.message.content = content
    completion = MagicMock()
    completion.choices = [choice]
    return completion


def _mock_stream(tokens: list[str]):
    chunks = []
    for token in tokens:
        chunk = MagicMock()
        chunk.choices = [MagicMock()]
        chunk.choices[0].delta.content = token
        chunks.append(chunk)
    return iter(chunks)


def test_store_preserves_order_and_applies_window_limit():
    store = ConversationStore(max_history_messages=4, max_conversations=2)
    cid = store.create_id()
    store.append_turn(cid, "Q1", "A1")
    store.append_turn(cid, "Q2", "A2")
    store.append_turn(cid, "Q3", "A3")

    history = store.get_history(cid)
    assert [m["content"] for m in history] == ["Q2", "A2", "Q3", "A3"]


def test_store_lru_evicts_oldest_conversation():
    store = ConversationStore(max_history_messages=6, max_conversations=2)
    store.append_turn("c1", "q1", "a1")
    store.append_turn("c2", "q2", "a2")
    store.get_history("c1")  # Touch c1 so c2 becomes oldest
    store.append_turn("c3", "q3", "a3")

    assert store.get_history("c1") != []
    assert store.get_history("c2") == []
    assert store.get_history("c3") != []


@patch("backend.main.get_groq_client")
def test_chat_creates_and_reuses_conversation_id(mock_get_client):
    fake_client = MagicMock()
    fake_client.chat.completions.create.side_effect = [
        _mock_completion("Om built Ask-Om with FastAPI and React."),
        _mock_completion("It uses Python, FastAPI, Pydantic v2, Groq SDK, and React."),
    ]
    mock_get_client.return_value = fake_client

    first = client.post("/chat", json={"message": "What is Ask-Om?"})
    assert first.status_code == 200
    cid = first.json()["conversation_id"]
    assert cid.startswith("conv_")

    second = client.post(
        "/chat",
        json={"message": "Which technologies did he use?", "conversation_id": cid},
    )
    assert second.status_code == 200
    assert second.json()["conversation_id"] == cid

    second_messages = fake_client.chat.completions.create.call_args_list[1].kwargs["messages"]
    assert second_messages[0]["role"] == "system"
    assert second_messages[1] == {"role": "user", "content": "What is Ask-Om?"}
    assert second_messages[2] == {
        "role": "assistant",
        "content": "Om built Ask-Om with FastAPI and React.",
    }
    assert second_messages[3] == {
        "role": "user",
        "content": "Which technologies did he use?",
    }


@patch("backend.main.get_groq_client")
def test_conversations_are_isolated(mock_get_client):
    fake_client = MagicMock()
    fake_client.chat.completions.create.side_effect = [
        _mock_completion("Reply A"),
        _mock_completion("Reply B"),
    ]
    mock_get_client.return_value = fake_client

    client.post("/chat", json={"message": "Message A", "conversation_id": "conv_alpha"})
    client.post("/chat", json={"message": "Message B", "conversation_id": "conv_beta"})

    beta_messages = fake_client.chat.completions.create.call_args_list[1].kwargs["messages"]
    assert len(beta_messages) == 2
    assert beta_messages[1]["content"] == "Message B"


def test_invalid_conversation_id_rejected():
    resp = client.post(
        "/chat",
        json={"message": "Hello", "conversation_id": "bad id! ../../etc"},
    )
    assert resp.status_code == 422

    del_resp = client.delete("/conversations/bad%20id!")
    assert del_resp.status_code == 422


@patch("backend.main.get_groq_client")
def test_clear_conversation_resets_history(mock_get_client):
    fake_client = MagicMock()
    fake_client.chat.completions.create.side_effect = [
        _mock_completion("First reply"),
        _mock_completion("Fresh reply"),
    ]
    mock_get_client.return_value = fake_client

    client.post("/chat", json={"message": "First question", "conversation_id": "conv_reset"})
    cleared = client.delete("/conversations/conv_reset")
    assert cleared.status_code == 200
    assert cleared.json() == {"conversation_id": "conv_reset", "cleared": True}

    client.post("/chat", json={"message": "After clear", "conversation_id": "conv_reset"})
    second_messages = fake_client.chat.completions.create.call_args_list[1].kwargs["messages"]
    assert len(second_messages) == 2
    assert second_messages[1]["content"] == "After clear"


@patch("backend.main.get_groq_client")
def test_stream_preserves_history_and_returns_header(mock_get_client):
    fake_client = MagicMock()
    fake_client.chat.completions.create.side_effect = [
        _mock_stream(["Crypto ", "Racket."]),
        _mock_stream(["Python ", "and ", "LSTM."]),
    ]
    mock_get_client.return_value = fake_client

    with client.stream(
        "POST",
        "/chat/stream",
        json={"message": "Name an AI project.", "conversation_id": "conv_stream1"},
    ) as resp1:
        assert resp1.status_code == 200
        assert resp1.headers["x-conversation-id"] == "conv_stream1"
        body1 = b"".join(resp1.iter_bytes()).decode("utf-8")
        assert "data: [DONE]" in body1

    with client.stream(
        "POST",
        "/chat/stream",
        json={"message": "What stack does it use?", "conversation_id": "conv_stream1"},
    ) as resp2:
        assert resp2.status_code == 200
        body2 = b"".join(resp2.iter_bytes()).decode("utf-8")
        assert "LSTM." in body2

    second_messages = fake_client.chat.completions.create.call_args_list[1].kwargs["messages"]
    assert second_messages[1] == {"role": "user", "content": "Name an AI project."}
    assert second_messages[2] == {"role": "assistant", "content": "Crypto Racket."}
    assert second_messages[3] == {"role": "user", "content": "What stack does it use?"}


@patch("backend.main.get_groq_client")
def test_stream_error_does_not_corrupt_history(mock_get_client):
    fake_client = MagicMock()
    fake_client.chat.completions.create.side_effect = [
        _mock_stream(["Stored ", "ok."]),
        RuntimeError("Upstream dropped"),
    ]
    mock_get_client.return_value = fake_client

    with client.stream(
        "POST",
        "/chat/stream",
        json={"message": "Hi", "conversation_id": "conv_err"},
    ) as r1:
        b"".join(r1.iter_bytes())

    with client.stream(
        "POST",
        "/chat/stream",
        json={"message": "Fail please", "conversation_id": "conv_err"},
    ) as r2:
        content = b"".join(r2.iter_bytes()).decode("utf-8")
        assert "event: error" in content

    history = conversation_store.get_history("conv_err")
    assert len(history) == 2
    assert history[1]["content"] == "Stored ok."
