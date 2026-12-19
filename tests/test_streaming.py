"""Tests for streaming chat endpoint."""

from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient

from backend.main import app

client = TestClient(app)


def _mock_groq_stream(tokens: list[str]) -> MagicMock:
    """
    Build a fake Groq streaming response.

    Returns an iterable of chunk objects that simulate the Groq streaming API.
    Each chunk has choices[0].delta.content containing one token.
    """
    chunks = []
    for token in tokens:
        chunk = MagicMock()
        chunk.choices = [MagicMock()]
        chunk.choices[0].delta.content = token
        chunks.append(chunk)
    return iter(chunks)


@patch("backend.main.get_groq_client")
def test_stream_valid_question(mock_get_client):
    """Test streaming endpoint returns chunks incrementally."""
    fake_client = MagicMock()
    fake_client.chat.completions.create.return_value = _mock_groq_stream(
        ["Om ", "is ", "a ", "Computer ", "Engineering ", "student."]
    )
    mock_get_client.return_value = fake_client

    with client.stream("POST", "/chat/stream", json={"message": "Tell me about Om."}) as resp:
        assert resp.status_code == 200
        assert resp.headers["content-type"] == "text/event-stream; charset=utf-8"

        # Collect all chunks
        chunks = []
        for line in resp.iter_lines():
            if line.startswith("data: "):
                chunks.append(line)

        # Verify chunks arrived
        assert len(chunks) >= 6  # At least the 6 tokens we mocked
        assert chunks[-1] == "data: [DONE]"

        # Verify tokens are in SSE format
        assert chunks[0] == "data: Om "
        assert chunks[1] == "data: is "


@patch("backend.main.get_groq_client")
def test_stream_complete_response(mock_get_client):
    """Test that streaming produces a coherent complete response."""
    fake_client = MagicMock()
    fake_client.chat.completions.create.return_value = _mock_groq_stream(
        ["Hello", ", ", "I'm ", "Om's ", "AI ", "representative."]
    )
    mock_get_client.return_value = fake_client

    with client.stream("POST", "/chat/stream", json={"message": "Hello"}) as resp:
        content = b"".join(resp.iter_bytes()).decode("utf-8")

        # Verify SSE format
        assert "data: Hello" in content
        assert "data: [DONE]" in content

        # Verify all tokens appear
        assert "Hello" in content
        assert "representative" in content


def test_stream_empty_message():
    """Streaming endpoint must reject empty messages before streaming starts."""
    resp = client.post("/chat/stream", json={"message": ""})
    assert resp.status_code == 422


def test_stream_whitespace_message():
    """Streaming endpoint must reject whitespace-only messages."""
    resp = client.post("/chat/stream", json={"message": "   "})
    assert resp.status_code == 422


def test_stream_missing_message():
    """Streaming endpoint must reject requests without a message field."""
    resp = client.post("/chat/stream", json={})
    assert resp.status_code == 422


@patch("backend.main.get_groq_client")
def test_stream_error_handling(mock_get_client):
    """Test that errors during streaming are sent as SSE error events."""
    fake_client = MagicMock()
    fake_client.chat.completions.create.side_effect = Exception("Network error")
    mock_get_client.return_value = fake_client

    with client.stream("POST", "/chat/stream", json={"message": "Test error"}) as resp:
        assert resp.status_code == 200  # Stream started successfully
        content = b"".join(resp.iter_bytes()).decode("utf-8")

        # Error should appear in the stream
        assert "event: error" in content
        assert "error occurred during streaming" in content


@patch("backend.main.get_groq_client")
def test_stream_uses_grounded_prompt(mock_get_client):
    """Verify streaming endpoint uses the same grounded system prompt."""
    fake_client = MagicMock()
    fake_client.chat.completions.create.return_value = _mock_groq_stream(["Response"])
    mock_get_client.return_value = fake_client

    client.post("/chat/stream", json={"message": "Test"})

    # Verify the system prompt was passed
    call_args = fake_client.chat.completions.create.call_args
    messages = call_args.kwargs["messages"]
    assert len(messages) == 2
    assert messages[0]["role"] == "system"
    assert "Om Shivsharan" in messages[0]["content"]
    assert "ONLY source of truth" in messages[0]["content"]


@patch("backend.main.get_groq_client")
def test_stream_model_and_params(mock_get_client):
    """Verify streaming uses the same model and parameters as non-streaming."""
    fake_client = MagicMock()
    fake_client.chat.completions.create.return_value = _mock_groq_stream(["Test"])
    mock_get_client.return_value = fake_client

    client.post("/chat/stream", json={"message": "Test"})

    call_args = fake_client.chat.completions.create.call_args
    assert call_args.kwargs["model"] == "openai/gpt-oss-120b"
    assert call_args.kwargs["temperature"] == 0.3
    assert call_args.kwargs["max_tokens"] == 1024
    assert call_args.kwargs["stream"] is True
