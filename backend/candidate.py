"""Load and validate the structured Ask-Om knowledge base from JSON files."""

import json
from pathlib import Path
from typing import TypeVar

from pydantic import BaseModel, ValidationError

from backend.models import (
    Candidate,
    GitHubData,
    KnowledgeBase,
    LeetCodeData,
    LinkedInData,
    ProjectsData,
)

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
CANDIDATE_JSON_PATH = DATA_DIR / "candidate.json"
RESUME_PDF_PATH = DATA_DIR / "Om_Shivsharan_Resume.pdf"

ModelT = TypeVar("ModelT", bound=BaseModel)


def _load_json_model(path: Path, model_cls: type[ModelT], label: str) -> ModelT:
    """Read a JSON file from disk and validate it against a Pydantic model."""
    try:
        raw = path.read_text(encoding="utf-8")
    except FileNotFoundError as exc:
        raise FileNotFoundError(f"{label} not found at {path}") from exc

    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise ValueError(f"{label} contains invalid JSON at {path}: {exc}") from exc

    try:
        return model_cls.model_validate(data)
    except ValidationError as exc:
        raise ValueError(f"{label} validation failed:\n{exc}") from exc


def load_candidate(data_dir: Path | None = None) -> Candidate:
    """Load and validate candidate.json and return a Candidate object."""
    base_dir = data_dir if data_dir is not None else DATA_DIR
    return _load_json_model(base_dir / "candidate.json", Candidate, "Candidate profile")


def load_knowledge_base(data_dir: Path | None = None) -> KnowledgeBase:
    """Load and validate all structured knowledge base files under data/."""
    base_dir = data_dir if data_dir is not None else DATA_DIR

    return KnowledgeBase(
        candidate=load_candidate(base_dir),
        projects=_load_json_model(
            base_dir / "projects.json", ProjectsData, "Projects data"
        ),
        github=_load_json_model(
            base_dir / "github_data.json", GitHubData, "GitHub snapshot"
        ),
        leetcode=_load_json_model(
            base_dir / "leetcode_data.json", LeetCodeData, "LeetCode snapshot"
        ),
        linkedin=_load_json_model(
            base_dir / "linkedin_data.json", LinkedInData, "LinkedIn snapshot"
        ),
    )


def get_resume_path(data_dir: Path | None = None) -> Path:
    """Return the path to the downloadable resume PDF."""
    base_dir = data_dir if data_dir is not None else DATA_DIR
    return base_dir / "Om_Shivsharan_Resume.pdf"
