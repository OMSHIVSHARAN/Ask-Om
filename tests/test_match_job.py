"""Tests for POST /match-job evidence-based job description matching."""

import json
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient

from backend.main import app

client = TestClient(app)


def _mock_json_completion(payload: dict | str) -> MagicMock:
    choice = MagicMock()
    choice.message.content = (
        payload if isinstance(payload, str) else json.dumps(payload)
    )
    completion = MagicMock()
    completion.choices = [choice]
    return completion


SAMPLE_MATCH_PAYLOAD = {
    "role_summary": "Junior Python Backend & AI Engineer role requiring FastAPI, Python, SQL, Docker, and Kubernetes.",
    "overall_assessment": "Strong backend fundamentals in Python, Django/FastAPI, and LLM API integration, with clear gaps in containerization and orchestration.",
    "suitability_recommendation": "moderate_fit",
    "recommendation_rationale": "Verified Python/FastAPI/SQL experience matches core backend needs, but Docker and Kubernetes are not present in the profile.",
    "matching_skills": [
        {
            "skill_or_requirement": "Python",
            "status": "verified_match",
            "evidence": "Listed as Advanced on resume and used across Ask-Om, AI-Resume-Screening, and BrainyBeam internship.",
            "source": "candidate.json",
        },
        {
            "skill_or_requirement": "FastAPI",
            "status": "verified_match",
            "evidence": "Used to build POST /chat, POST /chat/stream, and GET /resume in Ask-Om.",
            "source": "projects.json",
        },
    ],
    "partial_matches": [
        {
            "skill_or_requirement": "Agentic AI workflows",
            "status": "partial_or_related",
            "evidence": "Documented as a learning topic in the AI-Engineer learning log repo, not production experience.",
            "source": "github_data.json",
        }
    ],
    "missing_or_unverified_skills": [
        {
            "skill_or_requirement": "Docker",
            "status": "not_verified",
            "evidence": "Docker is not listed in the verified profile or repositories.",
            "source": "candidate.json",
        },
        {
            "skill_or_requirement": "Kubernetes",
            "status": "not_verified",
            "evidence": "Kubernetes is not listed in the verified profile.",
            "source": "candidate.json",
        },
    ],
    "relevant_projects": [
        {
            "name": "Ask-Om",
            "relevance": "Demonstrates FastAPI, Pydantic v2 validation, streaming APIs, and grounded LLM integration.",
            "technologies_used": ["Python 3.11", "FastAPI", "Pydantic v2", "Groq SDK"],
            "github_url": "https://github.com/OMSHIVSHARAN/Ask-Om",
            "evidence": "Implements /chat, /chat/stream, /match-job, and automated pytest tests.",
        }
    ],
    "education_and_experience_alignment": "Pursuing B.E. Computer Engineering (Class of 2027) with a Full Stack Developer Internship at BrainyBeam Technologies (May 2025 – Jul 2025).",
    "strengths": [
        "Hands-on Python, FastAPI, Django, and structured LLM engineering projects.",
        "186 LeetCode problems solved in the 2026-12-19 snapshot.",
    ],
    "skill_gaps": [
        "No verified Docker experience.",
        "No verified Kubernetes experience.",
    ],
    "preparation_suggestions": [
        "Containerize Ask-Om with a Dockerfile and docker-compose.yml.",
        "Practice deploying a FastAPI service to a cloud platform.",
    ],
}

VALID_JD = (
    "We are hiring a Junior Backend & AI Engineer proficient in Python, FastAPI, SQL, "
    "Docker, Kubernetes, and experience building LLM-powered APIs."
)


@patch("backend.main.get_groq_client")
def test_match_job_valid_response(mock_get_client):
    fake_client = MagicMock()
    fake_client.chat.completions.create.return_value = _mock_json_completion(
        SAMPLE_MATCH_PAYLOAD
    )
    mock_get_client.return_value = fake_client

    resp = client.post("/match-job", json={"job_description": VALID_JD})
    assert resp.status_code == 200
    data = resp.json()
    assert data["suitability_recommendation"] == "moderate_fit"
    assert len(data["matching_skills"]) == 2
    assert data["matching_skills"][0]["status"] == "verified_match"
    assert data["partial_matches"][0]["status"] == "partial_or_related"
    missing_names = [item["skill_or_requirement"] for item in data["missing_or_unverified_skills"]]
    assert "Docker" in missing_names
    assert "Kubernetes" in missing_names
    assert data["relevant_projects"][0]["name"] == "Ask-Om"

    call_kwargs = fake_client.chat.completions.create.call_args.kwargs
    assert call_kwargs["response_format"] == {"type": "json_object"}
    assert "VERIFIED KNOWLEDGE BASE" in call_kwargs["messages"][0]["content"]
    assert VALID_JD in call_kwargs["messages"][0]["content"]


def test_match_job_empty_rejected():
    resp = client.post("/match-job", json={"job_description": ""})
    assert resp.status_code == 422


def test_match_job_whitespace_rejected():
    resp = client.post("/match-job", json={"job_description": "     \n\t   "})
    assert resp.status_code == 422


def test_match_job_too_short_rejected():
    resp = client.post("/match-job", json={"job_description": "Need Python dev"})
    assert resp.status_code == 422


def test_match_job_too_long_rejected():
    resp = client.post("/match-job", json={"job_description": "x" * 12001})
    assert resp.status_code == 422


def test_match_job_missing_field_rejected():
    resp = client.post("/match-job", json={})
    assert resp.status_code == 422


@patch("backend.main.get_groq_client")
def test_match_job_invalid_llm_json_returns_502(mock_get_client):
    fake_client = MagicMock()
    fake_client.chat.completions.create.return_value = _mock_json_completion(
        "not valid json at all"
    )
    mock_get_client.return_value = fake_client

    resp = client.post("/match-job", json={"job_description": VALID_JD})
    assert resp.status_code == 502
    assert "invalid JSON" in resp.json()["detail"]


@patch("backend.main.get_groq_client")
def test_match_job_schema_violation_returns_502(mock_get_client):
    bad_payload = {**SAMPLE_MATCH_PAYLOAD, "suitability_recommendation": "guaranteed_hire"}
    fake_client = MagicMock()
    fake_client.chat.completions.create.return_value = _mock_json_completion(bad_payload)
    mock_get_client.return_value = fake_client

    resp = client.post("/match-job", json={"job_description": VALID_JD})
    assert resp.status_code == 502
    assert "validation" in resp.json()["detail"].lower()


@patch("backend.main.get_groq_client")
def test_match_job_llm_exception_returns_502(mock_get_client):
    fake_client = MagicMock()
    fake_client.chat.completions.create.side_effect = RuntimeError("Groq timeout")
    mock_get_client.return_value = fake_client

    resp = client.post("/match-job", json={"job_description": VALID_JD})
    assert resp.status_code == 502
