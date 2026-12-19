import { useState } from 'react'
import { SparkleIcon } from './Icons'
import './JobMatchWindow.css'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')
const MAX_CHARS = 12000

const SUITABILITY_META = {
  strong_fit: { label: 'Strong Fit', className: 'jd-badge-green' },
  moderate_fit: { label: 'Moderate Fit', className: 'jd-badge-blue' },
  stretch_role: { label: 'Stretch Role', className: 'jd-badge-amber' },
  insufficient_evidence: { label: 'Insufficient Evidence', className: 'jd-badge-muted' },
}

const STATUS_META = {
  verified_match: { label: 'Verified Match', className: 'jd-badge-green' },
  partial_or_related: { label: 'Partial / Related', className: 'jd-badge-amber' },
  not_found: { label: 'Not Found', className: 'jd-badge-red' },
  not_verified: { label: 'Not Verified', className: 'jd-badge-muted' },
}

function EvidenceGroup({ title, items }) {
  if (!items || items.length === 0) return null
  return (
    <section className="jd-section">
      <h3>{title}</h3>
      <div className="jd-evidence-list">
        {items.map((item, idx) => {
          const meta = STATUS_META[item.status] || STATUS_META.not_verified
          return (
            <div key={`${item.skill_or_requirement}-${idx}`} className="jd-evidence-card">
              <div className="jd-evidence-head">
                <strong>{item.skill_or_requirement}</strong>
                <span className={`jd-badge ${meta.className}`}>{meta.label}</span>
              </div>
              <p>{item.evidence}</p>
              {item.source && <span className="jd-source">Source: {item.source}</span>}
            </div>
          )
        })}
      </div>
    </section>
  )
}

function BulletSection({ title, items }) {
  if (!items || items.length === 0) return null
  return (
    <section className="jd-section">
      <h3>{title}</h3>
      <ul className="jd-list">
        {items.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>
    </section>
  )
}

export default function JobMatchWindow({ onBackToChat }) {
  const [jobDescription, setJobDescription] = useState('')
  const [result, setResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const charCount = jobDescription.length
  const trimmedLen = jobDescription.trim().length

  const handleAnalyze = async (e) => {
    e.preventDefault()
    if (isLoading) return

    if (trimmedLen === 0) {
      setError('Paste a job description before analyzing.')
      return
    }
    if (trimmedLen < 20) {
      setError('Job description is too short (minimum 20 characters).')
      return
    }
    if (charCount > MAX_CHARS) {
      setError(`Job description exceeds ${MAX_CHARS.toLocaleString()} characters.`)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_BASE}/match-job`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ job_description: jobDescription }),
      })

      const data = await response.json().catch(() => null)
      if (!response.ok) {
        const detail =
          typeof data?.detail === 'string'
            ? data.detail
            : `Request failed with status ${response.status}.`
        throw new Error(detail)
      }

      setResult(data)
    } catch (err) {
      setError(
        err.message || `Couldn't reach the backend at ${API_BASE}/match-job.`
      )
    } finally {
      setIsLoading(false)
    }
  }

  const suitability = result
    ? SUITABILITY_META[result.suitability_recommendation] || SUITABILITY_META.insufficient_evidence
    : null

  return (
    <div className="jd-window">
      <div className="jd-toolbar">
        <span className="jd-toolbar-title">
          <SparkleIcon size={13} color="#38bdf8" />
          <span>Evidence-Based Role Match</span>
        </span>
        <button type="button" className="jd-back-btn" onClick={onBackToChat}>
          Back to Ask Om
        </button>
      </div>

      <div className="jd-body">
        <form className="jd-form" onSubmit={handleAnalyze}>
          <label htmlFor="jd-input" className="jd-label">
            Paste a job description
          </label>
          <textarea
            id="jd-input"
            className="jd-textarea"
            value={jobDescription}
            onChange={(e) => {
              setJobDescription(e.target.value)
              if (error) setError(null)
            }}
            placeholder="Paste role responsibilities, required skills, and qualifications here..."
            rows={7}
            disabled={isLoading}
          />
          <div className="jd-form-footer">
            <span className={`jd-counter ${charCount > MAX_CHARS ? 'is-over' : ''}`}>
              {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()}
            </span>
            <div className="jd-form-buttons">
              {result && (
                <button
                  type="button"
                  className="jd-secondary-btn"
                  onClick={() => {
                    setResult(null)
                    setError(null)
                  }}
                  disabled={isLoading}
                >
                  Clear Result
                </button>
              )}
              <button
                type="submit"
                className="jd-submit-btn"
                disabled={isLoading || trimmedLen === 0}
              >
                {isLoading ? 'Analyzing...' : 'Analyze Match'}
              </button>
            </div>
          </div>
        </form>

        {error && <div className="jd-error">{error}</div>}

        {result && (
          <div className="jd-results">
            <div className="jd-summary-card">
              <div className="jd-summary-head">
                <h2>{result.role_summary}</h2>
                <span className={`jd-badge ${suitability.className}`}>
                  {suitability.label}
                </span>
              </div>
              <p className="jd-assessment">{result.overall_assessment}</p>
              <p className="jd-rationale">
                <strong>Recommendation:</strong> {result.recommendation_rationale}
              </p>
            </div>

            <EvidenceGroup title="Matching Technical Skills" items={result.matching_skills} />
            <EvidenceGroup title="Partial or Related Experience" items={result.partial_matches} />
            <EvidenceGroup
              title="Missing or Unverified Requirements"
              items={result.missing_or_unverified_skills}
            />

            {result.relevant_projects?.length > 0 && (
              <section className="jd-section">
                <h3>Relevant Projects</h3>
                <div className="jd-evidence-list">
                  {result.relevant_projects.map((proj, idx) => (
                    <div key={`${proj.name}-${idx}`} className="jd-evidence-card">
                      <div className="jd-evidence-head">
                        <strong>{proj.name}</strong>
                        {proj.github_url && (
                          <a
                            href={proj.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="jd-project-link"
                          >
                            GitHub &rarr;
                          </a>
                        )}
                      </div>
                      <p>{proj.relevance}</p>
                      <p className="jd-project-evidence">{proj.evidence}</p>
                      {proj.technologies_used?.length > 0 && (
                        <div className="jd-tags">
                          {proj.technologies_used.map((tech) => (
                            <span key={tech}>{tech}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="jd-section">
              <h3>Education &amp; Experience Alignment</h3>
              <div className="jd-evidence-card">
                <p>{result.education_and_experience_alignment}</p>
              </div>
            </section>

            <BulletSection title="Strengths Supported by Evidence" items={result.strengths} />
            <BulletSection title="Skill Gaps" items={result.skill_gaps} />
            <BulletSection title="Suggested Preparation Areas" items={result.preparation_suggestions} />
          </div>
        )}
      </div>
    </div>
  )
}
