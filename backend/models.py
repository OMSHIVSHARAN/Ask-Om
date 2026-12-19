"""Pydantic models for the structured Ask-Om knowledge base and API schemas."""

import re
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator


ProficiencyLevel = Literal["Beginner", "Intermediate", "Advanced", "Not specified"]
ProjectStatus = Literal["implemented", "in_progress", "planned", "learning_log"]
DataFreshness = Literal["stored_snapshot", "live"]
RepoType = Literal[
    "project",
    "project_component",
    "dsa_archive",
    "learning_log",
    "practice_app",
    "profile_config",
    "fork",
]
MatchStatus = Literal[
    "verified_match",
    "partial_or_related",
    "not_found",
    "not_verified",
]
SuitabilityLevel = Literal[
    "strong_fit",
    "moderate_fit",
    "stretch_role",
    "insufficient_evidence",
]

CONVERSATION_ID_PATTERN = re.compile(r"^[A-Za-z0-9_-]{1,64}$")
MIN_JD_LENGTH = 20
MAX_JD_LENGTH = 12000


class ContactInfo(BaseModel):
    email: str | None = None
    phone: str | None = None


class Education(BaseModel):
    degree: str
    branch: str
    college: str
    university: str
    start_date: str | None = None
    graduation_year: int
    expected_graduation: str | None = None
    status: str | None = None
    cgpa: str | None = None
    cgpa_note: str | None = None


class SkillItem(BaseModel):
    name: str
    proficiency: ProficiencyLevel = "Not specified"
    source: str | None = None


class Skills(BaseModel):
    programming: list[SkillItem] = Field(default_factory=list)
    ai_ml: list[SkillItem] = Field(default_factory=list)
    backend: list[SkillItem] = Field(default_factory=list)
    frontend: list[SkillItem] = Field(default_factory=list)
    database: list[SkillItem] = Field(default_factory=list)
    developer_tools: list[SkillItem] = Field(default_factory=list)
    cloud_deployment: list[SkillItem] = Field(default_factory=list)
    cs_fundamentals: list[SkillItem] = Field(default_factory=list)


class ExperienceItem(BaseModel):
    role: str
    organization: str
    employment_type: str
    start_date: str
    end_date: str
    responsibilities: list[str] = Field(default_factory=list)
    verified_accomplishments: list[str] = Field(default_factory=list)
    source: str | None = None


class AchievementItem(BaseModel):
    title: str
    level: str | None = None
    description: str
    source: str | None = None


class CertificationItem(BaseModel):
    name: str
    issuer: str
    date: str | None = None
    details: str | None = None
    source: str | None = None


class SocialLinks(BaseModel):
    github: str | None = None
    linkedin: str | None = None
    leetcode: str | None = None
    portfolio: str | None = None


class Candidate(BaseModel):
    name: str
    headline: str
    location: str | None = None
    contact: ContactInfo | None = None
    career_interests: list[str] = Field(default_factory=list)
    summary: str | None = None
    education: Education
    skills: Skills
    unverified_or_absent_topics: list[str] = Field(default_factory=list)
    experience: list[ExperienceItem] = Field(default_factory=list)
    achievements: list[AchievementItem] = Field(default_factory=list)
    certifications: list[CertificationItem] = Field(default_factory=list)
    social_links: SocialLinks
    resume_file: str | None = None
    last_updated: str | None = None


class ProjectEntry(BaseModel):
    name: str
    category: str
    status: ProjectStatus = "implemented"
    problem_statement: str
    description: str
    technologies: list[str] = Field(default_factory=list)
    architecture: str | None = None
    contribution: str | None = None
    implementation_details: list[str] = Field(default_factory=list)
    planned_features: list[str] = Field(default_factory=list)
    verified_results: list[str] = Field(default_factory=list)
    github_url: str | None = None
    deployment_url: str | None = None
    source: str | None = None


class ProjectsData(BaseModel):
    last_updated: str
    projects: list[ProjectEntry] = Field(default_factory=list)


class GitHubRepo(BaseModel):
    name: str
    url: str
    description: str | None = None
    language: str | None = None
    stars: int = Field(default=0, ge=0)
    forks: int = Field(default=0, ge=0)
    is_fork: bool = False
    repo_type: RepoType = "project"
    homepage: str | None = None
    pushed_at: str | None = None


class GitHubData(BaseModel):
    snapshot_date: str
    data_freshness: DataFreshness = "stored_snapshot"
    source: str
    note: str | None = None
    username: str
    display_name: str | None = None
    profile_url: str
    bio: str | None = None
    location: str | None = None
    public_repos_count: int = Field(ge=0)
    owned_repos_count: int = Field(ge=0)
    forked_repos_count: int = Field(ge=0)
    followers: int = Field(default=0, ge=0)
    following: int = Field(default=0, ge=0)
    repositories: list[GitHubRepo] = Field(default_factory=list)


class LeetCodeSolved(BaseModel):
    total: int = Field(ge=0)
    easy: int = Field(ge=0)
    medium: int = Field(ge=0)
    hard: int = Field(ge=0)
    accepted_submissions_total: int = Field(default=0, ge=0)

    @model_validator(mode="after")
    def total_must_match_breakdown(self) -> "LeetCodeSolved":
        if self.total != self.easy + self.medium + self.hard:
            raise ValueError("LeetCode total must equal easy + medium + hard.")
        return self


class LeetCodeContest(BaseModel):
    attended_contests: int = Field(default=0, ge=0)
    rating: float | None = Field(default=None, ge=0)
    global_ranking: int | None = Field(default=None, ge=0)
    top_percentage: float | None = Field(default=None, ge=0, le=100)


class LeetCodeTopic(BaseModel):
    topic: str
    problems_solved: int = Field(ge=0)


class LeetCodeData(BaseModel):
    snapshot_date: str
    data_freshness: DataFreshness = "stored_snapshot"
    source: str
    note: str | None = None
    username: str
    profile_url: str
    about_me: str | None = None
    global_ranking: int | None = Field(default=None, ge=0)
    reputation: int = Field(default=0, ge=0)
    solved: LeetCodeSolved
    contest: LeetCodeContest | None = None
    badges: list[str] = Field(default_factory=list)
    top_topics: list[LeetCodeTopic] = Field(default_factory=list)


class LinkedInData(BaseModel):
    snapshot_date: str
    data_freshness: DataFreshness = "stored_snapshot"
    access_status: Literal["public", "user_supplied", "not_publicly_accessible"]
    profile_url: str
    headline: str | None = None
    experience: list[str] = Field(default_factory=list)
    education: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    notes: str | None = None


class KnowledgeBase(BaseModel):
    """Unified validated container for all Ask-Om knowledge base sources."""

    candidate: Candidate
    projects: ProjectsData
    github: GitHubData
    leetcode: LeetCodeData
    linkedin: LinkedInData


class ChatRequest(BaseModel):
    message: str
    conversation_id: str | None = None

    @field_validator("message")
    @classmethod
    def message_must_not_be_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Message must not be empty or only whitespace.")
        return v.strip()

    @field_validator("conversation_id")
    @classmethod
    def conversation_id_must_be_valid(cls, v: str | None) -> str | None:
        if v is None:
            return None
        stripped = v.strip()
        if not stripped or not CONVERSATION_ID_PATTERN.match(stripped):
            raise ValueError(
                "conversation_id must be 1–64 characters using only letters, digits, '_' or '-'."
            )
        return stripped


class ChatResponse(BaseModel):
    response: str
    conversation_id: str


class JobMatchRequest(BaseModel):
    job_description: str

    @field_validator("job_description")
    @classmethod
    def job_description_must_be_valid(cls, v: str) -> str:
        stripped = v.strip()
        if not stripped:
            raise ValueError("Job description must not be empty or only whitespace.")
        if len(stripped) < MIN_JD_LENGTH:
            raise ValueError(
                f"Job description is too short (minimum {MIN_JD_LENGTH} characters)."
            )
        if len(stripped) > MAX_JD_LENGTH:
            raise ValueError(
                f"Job description is too long (maximum {MAX_JD_LENGTH} characters)."
            )
        return stripped


class EvidenceItem(BaseModel):
    skill_or_requirement: str
    status: MatchStatus
    evidence: str
    source: str | None = None


class RelevantProjectMatch(BaseModel):
    name: str
    relevance: str
    technologies_used: list[str] = Field(default_factory=list)
    github_url: str | None = None
    evidence: str


class JobMatchResponse(BaseModel):
    role_summary: str
    overall_assessment: str
    suitability_recommendation: SuitabilityLevel
    recommendation_rationale: str
    matching_skills: list[EvidenceItem] = Field(default_factory=list)
    partial_matches: list[EvidenceItem] = Field(default_factory=list)
    missing_or_unverified_skills: list[EvidenceItem] = Field(default_factory=list)
    relevant_projects: list[RelevantProjectMatch] = Field(default_factory=list)
    education_and_experience_alignment: str
    strengths: list[str] = Field(default_factory=list)
    skill_gaps: list[str] = Field(default_factory=list)
    preparation_suggestions: list[str] = Field(default_factory=list)
