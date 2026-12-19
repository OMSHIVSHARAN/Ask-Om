"""Evidence-based job description matching kept separate from chat logic."""

import json

from groq import Groq
from pydantic import ValidationError

from backend.models import JobMatchResponse, KnowledgeBase
from backend.prompts import build_job_match_prompt

MODEL_NAME = "openai/gpt-oss-120b"


def _strip_json_fences(raw: str) -> str:
    """Handle occasional markdown code fences if a model emits them."""
    text = raw.strip()
    if text.startswith("```"):
        lines = text.splitlines()
        if lines and lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        text = "\n".join(lines).strip()
    return text


def match_job_description(
    job_description: str,
    knowledge_base: KnowledgeBase,
    client: Groq,
) -> JobMatchResponse:
    """Evaluate a job description against the verified knowledge base."""
    prompt = build_job_match_prompt(knowledge_base, job_description)

    completion = client.chat.completions.create(
        model=MODEL_NAME,
        messages=[
            {"role": "system", "content": prompt},
            {
                "role": "user",
                "content": "Analyze this job description against the verified profile and return the structured JSON object.",
            },
        ],
        temperature=0.2,
        max_tokens=2048,
        response_format={"type": "json_object"},
    )

    raw_content = completion.choices[0].message.content or ""
    cleaned = _strip_json_fences(raw_content)

    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise ValueError(f"AI returned invalid JSON for job match: {exc}") from exc

    try:
        return JobMatchResponse.model_validate(parsed)
    except ValidationError as exc:
        raise ValueError(f"AI job match response failed validation:\n{exc}") from exc
