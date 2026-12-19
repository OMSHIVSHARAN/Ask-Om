"""Tests for the expanded Ask-Om structured knowledge base and /resume endpoint."""

import json
from pathlib import Path
from unittest.mock import MagicMock, patch

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from backend.candidate import DATA_DIR, load_candidate, load_knowledge_base
from backend.main import app
from backend.models import LeetCodeSolved, SkillItem
from backend.prompts import build_system_prompt

client = TestClient(app)


def _mock_groq_response(content: str) -> MagicMock:
    choice = MagicMock()
    choice.message.content = content
    completion = MagicMock()
    completion.choices = [choice]
    return completion


def test_load_full_knowledge_base():
    kb = load_knowledge_base()
    assert kb.candidate.name == "Om Shivsharan"
    assert kb.candidate.education.graduation_year == 2027
    assert kb.candidate.education.cgpa is None
    assert len(kb.candidate.experience) == 1
    assert kb.candidate.experience[0].organization == "BrainyBeam Technologies Pvt. Ltd."
    assert len(kb.projects.projects) >= 8
    assert kb.github.public_repos_count == 18
    assert kb.github.data_freshness == "stored_snapshot"
    assert kb.leetcode.solved.total == 186
    assert kb.leetcode.data_freshness == "stored_snapshot"
    assert kb.linkedin.access_status == "not_publicly_accessible"


def test_backward_compatible_load_candidate():
    candidate = load_candidate()
    assert candidate.name == "Om Shivsharan"
    assert candidate.social_links.github == "https://github.com/OMSHIVSHARAN"


def test_approved_contact_details_and_no_secrets_in_data():
    """Verify approved contact details are present and no API keys leak into data JSON."""
    kb = load_knowledge_base()
    assert kb.candidate.contact is not None
    assert kb.candidate.contact.email == "omshivsharan777@gmail.com"
    assert kb.candidate.contact.phone == "+91-7775020684"

    for json_file in DATA_DIR.glob("*.json"):
        raw = json_file.read_text(encoding="utf-8")
        assert "gsk_" not in raw, f"Groq API key leaked in {json_file.name}"
        assert "GROQ_API_KEY" not in raw, f"Env var leaked in {json_file.name}"


def test_invalid_skill_proficiency_rejected():
    with pytest.raises(ValidationError):
        SkillItem(name="Python", proficiency="World-Class")


def test_leetcode_breakdown_mismatch_rejected():
    with pytest.raises(ValidationError):
        LeetCodeSolved(total=200, easy=52, medium=108, hard=26)


def test_missing_file_raises_file_not_found(tmp_path: Path):
    with pytest.raises(FileNotFoundError):
        load_knowledge_base(tmp_path)


def test_invalid_json_raises_value_error(tmp_path: Path):
    (tmp_path / "candidate.json").write_text("{not valid json", encoding="utf-8")
    with pytest.raises(ValueError, match="invalid JSON"):
        load_candidate(tmp_path)


def test_invalid_schema_raises_value_error(tmp_path: Path):
    (tmp_path / "candidate.json").write_text(
        json.dumps({"name": "Om"}), encoding="utf-8"
    )
    with pytest.raises(ValueError, match="validation failed"):
        load_candidate(tmp_path)


def test_system_prompt_contains_grounding_and_snapshots():
    kb = load_knowledge_base()
    prompt = build_system_prompt(kb)

    assert "ONLY source of truth" in prompt
    assert "stored snapshots" in prompt
    assert "NEVER claim live real-time access" in prompt
    assert "2026-12-19" in prompt
    assert "is_fork" in prompt
    assert "learning_log" in prompt
    assert "not_publicly_accessible" in prompt
    assert "unverified_or_absent_topics" in prompt
    assert "BrainyBeam Technologies Pvt. Ltd." in prompt
    assert "Crypto Racket" in prompt
    assert "Ask-Om" in prompt
    assert "186" in prompt


def test_resume_download_endpoint():
    resp = client.get("/resume")
    assert resp.status_code == 200
    assert resp.headers["content-type"] == "application/pdf"
    assert "Om_Shivsharan_Resume.pdf" in resp.headers.get("content-disposition", "")
    assert resp.content.startswith(b"%PDF-1.4")


def test_resume_download_missing_returns_404(tmp_path: Path):
    with patch("backend.main.get_resume_path", return_value=tmp_path / "missing.pdf"):
        resp = client.get("/resume")
        assert resp.status_code == 404


@pytest.mark.parametrize(
    "question,mock_reply,required_terms",
    [
        (
            "Does Om know Docker and FastAPI?",
            "Om has used FastAPI in the Ask-Om project, while Docker experience is not listed in the verified profile.",
            ["fastapi", "docker", "not"],
        ),
        (
            "Has he worked with RAG?",
            "No, RAG and vector databases are not implemented or listed in the verified profile; Ask-Om uses structured JSON context injection instead.",
            ["rag", "not"],
        ),
        (
            "Explain his final-year project.",
            "Final-year project details are not available in the verified profile yet.",
            ["final-year", "not available"],
        ),
        (
            "What is his LeetCode progress?",
            "Based on the 2026-12-19 stored snapshot (not live data), WhileOmSleeps has solved 186 problems (52 Easy, 108 Medium, 26 Hard) with a 1902.38 contest rating.",
            ["186", "snapshot", "2026-12-19"],
        ),
    ],
)
@patch("backend.main.get_groq_client")
def test_recruiter_questions_grounded(mock_get_client, question, mock_reply, required_terms):
    fake_client = MagicMock()
    fake_client.chat.completions.create.return_value = _mock_groq_response(mock_reply)
    mock_get_client.return_value = fake_client

    resp = client.post("/chat", json={"message": question})
    assert resp.status_code == 200
    answer = resp.json()["response"].lower()
    for term in required_terms:
        assert term in answer

    # Confirm the full knowledge base system prompt was sent to the LLM
    sent_messages = fake_client.chat.completions.create.call_args.kwargs["messages"]
    assert sent_messages[0]["role"] == "system"
    assert "VERIFIED KNOWLEDGE BASE" in sent_messages[0]["content"]
