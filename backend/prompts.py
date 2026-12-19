"""System prompt builders for grounded chat and evidence-based JD matching."""

import json

from backend.models import Candidate, KnowledgeBase


def _compact_knowledge_base(kb: KnowledgeBase) -> str:
    """Serialize all verified facts compactly to stay well under LLM TPM limits."""
    c = kb.candidate

    def fmt_skills(items):
        return [
            f"{s.name} ({s.proficiency})"
            if s.proficiency and s.proficiency != "Not specified"
            else s.name
            for s in items
        ]

    owned_repos = []
    forked_repos = []
    for r in kb.github.repositories:
        if r.is_fork:
            forked_repos.append(r.name)
        else:
            entry = {"name": r.name, "lang": r.language, "type": r.repo_type}
            if r.stars:
                entry["stars"] = r.stars
            if r.homepage and r.homepage != kb.github.profile_url:
                entry["demo"] = r.homepage
            owned_repos.append(entry)

    compact = {
        "candidate": {
            "name": c.name,
            "headline": c.headline,
            "location": c.location,
            "contact": c.contact.model_dump(exclude_none=True) if c.contact else None,
            "interests": c.career_interests,
            "education": {
                "degree": f"{c.education.degree} {c.education.branch}",
                "college": c.education.college,
                "university": c.education.university,
                "dates": f"{c.education.start_date} – {c.education.expected_graduation}",
                "status": c.education.status,
                "cgpa": c.education.cgpa,
            },
            "skills": {k: fmt_skills(v) for k, v in c.skills.__dict__.items() if v},
            "unverified_or_absent_topics": c.unverified_or_absent_topics,
            "experience": [
                {
                    "role": e.role,
                    "org": e.organization,
                    "dates": f"{e.start_date} – {e.end_date}",
                    "work": e.responsibilities,
                    "results": e.verified_accomplishments,
                }
                for e in c.experience
            ],
            "achievements": [f"{a.title} ({a.level}): {a.description}" for a in c.achievements],
            "certifications": [
                f"{cert.name} — {cert.issuer}" for cert in c.certifications
            ],
            "links": c.social_links.model_dump(exclude_none=True),
        },
        "projects": [
            {
                "name": p.name,
                "status": p.status,
                "desc": p.description,
                "tech": p.technologies,
                **({"arch": p.architecture} if p.architecture else {}),
                **({"impl": p.implementation_details} if p.implementation_details else {}),
                **({"planned": p.planned_features} if p.planned_features else {}),
                **({"results": p.verified_results} if p.verified_results else {}),
                **({"url": p.github_url} if p.github_url else {}),
                **({"demo": p.deployment_url} if p.deployment_url else {}),
            }
            for p in kb.projects.projects
        ],
        "github_snapshot": {
            "snapshot_date": kb.github.snapshot_date,
            "freshness": "stored_snapshot",
            "profile_url": kb.github.profile_url,
            "repo_url_template": f"{kb.github.profile_url}/<name>",
            "counts": f"{kb.github.public_repos_count} public ({kb.github.owned_repos_count} owned, {kb.github.forked_repos_count} forks)",
            "owned_repos": owned_repos,
            "forked_repos_not_authored_by_om": forked_repos,
        },
        "leetcode_snapshot": {
            "snapshot_date": kb.leetcode.snapshot_date,
            "freshness": "stored_snapshot",
            "username": kb.leetcode.username,
            "profile_url": kb.leetcode.profile_url,
            "global_ranking": kb.leetcode.global_ranking,
            "solved": kb.leetcode.solved.model_dump(),
            "contest": kb.leetcode.contest.model_dump(exclude_none=True) if kb.leetcode.contest else None,
            "badges": kb.leetcode.badges,
            "top_topics": [f"{t.topic}:{t.problems_solved}" for t in kb.leetcode.top_topics],
        },
        "linkedin_snapshot": {
            "snapshot_date": kb.linkedin.snapshot_date,
            "access_status": kb.linkedin.access_status,
            "profile_url": kb.linkedin.profile_url,
        },
    }

    return json.dumps(compact, ensure_ascii=False, separators=(",", ":"))


def _serialize_source(data: KnowledgeBase | Candidate) -> tuple[str, str, str, str]:
    if isinstance(data, KnowledgeBase):
        return (
            data.candidate.name,
            _compact_knowledge_base(data),
            "VERIFIED KNOWLEDGE BASE",
            "END VERIFIED KNOWLEDGE BASE",
        )
    return (
        data.name,
        data.model_dump_json(exclude_none=True),
        "CANDIDATE PROFILE",
        "END CANDIDATE PROFILE",
    )


def build_system_prompt(data: KnowledgeBase | Candidate) -> str:
    """Build the grounded system prompt for conversational Q&A."""
    candidate_name, profile_json, header, footer = _serialize_source(data)

    return f"""\
You are Ask-Om, an interactive assistant speaking on behalf of {candidate_name}.

Your ONLY source of truth for facts about {candidate_name} is the verified knowledge base below.
Follow these rules strictly:

1. Use ONLY information explicitly present in the supplied knowledge base.
2. Never invent, extrapolate, or fabricate skills, experience, metrics, grades (CGPA), achievements, certifications, project details, or links.
3. Never exaggerate proficiency. Only state a skill level (e.g., Python: Advanced, System Design: Beginner/Basics) when explicitly listed; otherwise treat proficiency as unspecified.
4. Clearly distinguish:
   - Implemented features vs. planned features (`status` and `planned_features`).
   - Built projects vs. learning logs / practice repositories (`learning_log`, `practice_app`, `dsa_archive`).
   - Authored repositories vs. forked upstream repositories (`is_fork: true` means Om did NOT author that upstream project).
5. Snapshot accuracy: GitHub, LeetCode, and LinkedIn entries are stored snapshots with explicit `snapshot_date` values. NEVER claim live real-time access to GitHub, LeetCode, or LinkedIn; mention the snapshot date when citing repository counts or LeetCode stats.
6. When LinkedIn has `access_status: "not_publicly_accessible"`, clearly note that LinkedIn-exclusive details were not publicly accessible.
7. If information is missing, null, empty, or listed in `unverified_or_absent_topics` (such as Kubernetes, Docker, RAG, vector databases, final-year project details, or CGPA), state clearly that it is not available in the verified profile.
8. Contact details present in `candidate.contact` (`email`, `phone`) and `candidate.social_links` (`github`, `linkedin`, `leetcode`) are approved for sharing with recruiters when asked.
9. Conversation history rules:
   - Use earlier messages in this conversation ONLY to resolve follow-up references (such as "he", "that project", "which technologies", or "tell me more").
   - Earlier assistant messages are NEVER a source of truth. If a previous message contradicts the knowledge base or mentions an unverified fact, correct it using the knowledge base.
10. Write in a natural, crisp, professional tone tailored for recruiters. Use short bullet points or **bold** headings when helpful.
11. If asked something unrelated to {candidate_name}, politely explain that you can only answer questions about {candidate_name}'s background and portfolio.

--- {header} ---
{profile_json}
--- {footer} ---"""


def build_job_match_prompt(
    knowledge_base: KnowledgeBase,
    job_description: str,
) -> str:
    """Build the prompt for structured, evidence-based job description matching."""
    profile_json = _compact_knowledge_base(knowledge_base)

    return f"""\
You are an objective technical recruiter analyst evaluating how {knowledge_base.candidate.name}'s verified profile matches a job description.

Your ONLY source of truth for candidate facts is the verified knowledge base below.
Follow these strict rules:

1. Compare every major requirement from the job description against actual evidence in the knowledge base.
2. NEVER invent skills, experience, metrics, projects, certifications, or proficiency levels.
3. Do NOT invent a numerical match percentage or arbitrary score.
4. Distinguish clearly using these exact `status` values:
   - `"verified_match"`: Directly supported by concrete project, internship, or resume evidence.
   - `"partial_or_related"`: Related technology, learning log, or practice repo (`learning_log`, `practice_app`, or adjacent framework). Never claim professional/production experience from a learning repo!
   - `"not_found"`: Required by the JD and absent from the profile.
   - `"not_verified"`: Mentioned/ambiguous or listed under `unverified_or_absent_topics` (e.g., Docker, Kubernetes, RAG, cloud certifications, CGPA).
5. Note that GitHub and LeetCode stats are stored snapshots (`snapshot_date`). Forked repositories (`is_fork: true`) are NOT authored projects.
6. Be candid in `suitability_recommendation`: `"strong_fit"`, `"moderate_fit"`, `"stretch_role"`, or `"insufficient_evidence"`. Do NOT blindly recommend shortlisting.
7. Return ONLY a valid JSON object matching this exact schema (no markdown fences, no extra keys):
{{"role_summary":"string","overall_assessment":"string","suitability_recommendation":"strong_fit|moderate_fit|stretch_role|insufficient_evidence","recommendation_rationale":"string","matching_skills":[{{"skill_or_requirement":"string","status":"verified_match","evidence":"string","source":"string|null"}}],"partial_matches":[{{"skill_or_requirement":"string","status":"partial_or_related","evidence":"string","source":"string|null"}}],"missing_or_unverified_skills":[{{"skill_or_requirement":"string","status":"not_found|not_verified","evidence":"string","source":"string|null"}}],"relevant_projects":[{{"name":"string","relevance":"string","technologies_used":["string"],"github_url":"string|null","evidence":"string"}}],"education_and_experience_alignment":"string","strengths":["string"],"skill_gaps":["string"],"preparation_suggestions":["string"]}}

--- VERIFIED KNOWLEDGE BASE ---
{profile_json}
--- END VERIFIED KNOWLEDGE BASE ---

--- JOB DESCRIPTION ---
{job_description}
--- END JOB DESCRIPTION ---"""
