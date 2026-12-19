import { FolderIcon, SparkleIcon } from './Icons'
import './WindowContents.css'

const AskOmActionButton = ({ label, prompt, onAskOm }) => (
  <button
    type="button"
    className="win-ask-btn"
    onClick={() => onAskOm?.(prompt)}
  >
    <SparkleIcon size={14} color="#ffffff" />
    <span>{label}</span>
  </button>
)

const DownloadIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const PROJECTS = [
  {
    name: 'Ask-Om',
    status: 'Active',
    badgeClass: 'win-badge-blue',
    summary:
      'AI-powered interactive portfolio backed by FastAPI, Pydantic v2 validation, Groq LLM, SSE streaming, structured JSON knowledge base, and downloadable resume.',
    tags: ['Python', 'FastAPI', 'Pydantic v2', 'Groq SDK', 'React', 'Vite'],
    link: 'https://github.com/OMSHIVSHARAN/Ask-Om',
  },
  {
    name: 'Crypto Racket',
    status: 'Project',
    badgeClass: 'win-badge-blue',
    summary:
      'AI cryptocurrency prediction platform separating LSTM inference (crypto_model.pkl), REST API backend, and React + TypeScript dashboards with Supabase.',
    tags: ['Python', 'LSTM', 'React', 'TypeScript', 'Supabase'],
    link: 'https://github.com/OMSHIVSHARAN/CryptoRacket',
  },
  {
    name: 'AI Resume Screening',
    status: 'Project',
    badgeClass: 'win-badge-blue',
    summary:
      'Resume–JD matcher parsing PDF/DOCX documents and extracting structured match scores and skill reasoning via Pydantic and Groq API.',
    tags: ['Python', 'Groq API', 'Pydantic', 'pypdf', 'python-docx'],
    link: 'https://github.com/OMSHIVSHARAN/AI-Resume-Screening',
  },
  {
    name: 'E-Commerce Web App',
    status: 'Internship',
    badgeClass: 'win-badge-amber',
    summary:
      'Full-stack Django e-commerce app built at BrainyBeam Technologies featuring OTP email auth, catalog, cart, Razorpay checkout, and admin panel.',
    tags: ['Django', 'Python', 'MySQL', 'SQLite', 'Razorpay API'],
    link: 'https://github.com/OMSHIVSHARAN/ecom_internship',
  },
  {
    name: 'Not-Hot-Dog Detector',
    status: 'Live Demo',
    badgeClass: 'win-badge-green',
    summary:
      'Browser image classifier using the Hugging Face Inference API, deployed publicly on GitHub Pages.',
    tags: ['JavaScript', 'HTML/CSS', 'Hugging Face API'],
    link: 'https://OMSHIVSHARAN.github.io/Not-Hot-Dog/',
  },
]

export function ProjectsWindowContent({ onAskOm }) {
  return (
    <div className="win-panel win-finder">
      <div className="win-finder-toolbar">
        <span className="win-crumb">Om&apos;s Portfolio</span>
        <span className="win-crumb-sep">/</span>
        <span className="win-crumb-current">Projects</span>
        <span className="win-crumb-meta">GitHub · Dec 2026</span>
      </div>

      <div className="win-finder-grid">
        {PROJECTS.map((project, idx) => (
          <div key={project.name} className="win-card win-card-featured">
            <div className="win-card-icon">
              <FolderIcon size={36} idSuffix={`win-proj-${idx}`} />
            </div>
            <div className="win-card-body">
              <div className="win-card-title-row">
                <h3>{project.name}</h3>
                <span className={`win-badge ${project.badgeClass}`}>{project.status}</span>
              </div>
              <p>{project.summary}</p>
              <div className="win-tags">
                {project.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="win-inline-link"
              >
                Open link &rarr;
              </a>
            </div>
          </div>
        ))}

        <div className="win-footer-action">
          <AskOmActionButton
            label="Ask Om about Projects"
            prompt="Explain Om's AI/ML and full-stack projects."
            onAskOm={onAskOm}
          />
        </div>
      </div>
    </div>
  )
}

export function SkillsWindowContent({ onAskOm }) {
  const stackCategories = [
    {
      name: 'Programming Languages',
      items: ['Python (Advanced)', 'C++', 'Java', 'JavaScript', 'TypeScript', 'SQL'],
    },
    {
      name: 'AI / ML & LLM Engineering',
      items: [
        'Machine Learning',
        'Pandas',
        'NumPy',
        'Matplotlib',
        'TensorFlow',
        'Keras',
        'LSTM',
        'Groq SDK',
        'Prompt Engineering',
        'Pydantic Structured Outputs',
      ],
    },
    {
      name: 'Backend & APIs',
      items: ['Django', 'FastAPI', 'Uvicorn', 'Pydantic v2', 'REST APIs', 'SSE Streaming'],
    },
    {
      name: 'Frontend & Databases',
      items: ['React.js', 'Vite', 'HTML5', 'CSS3', 'Bootstrap', 'MySQL', 'SQLite', 'Supabase'],
    },
    {
      name: 'Tools & CS Fundamentals',
      items: ['Git', 'GitHub', 'GitHub Pages', 'Razorpay API', 'uv', 'pytest', 'DSA', 'OOP', 'DBMS', 'OS', 'System Design (Basics)'],
    },
  ]

  return (
    <div className="win-panel">
      <div className="win-browser-bar">
        <div className="win-url-pill">om-portfolio.local/skills</div>
      </div>

      <div className="win-section-intro">
        <h2>Technical Stack</h2>
        <p>Core languages, frameworks, and tools used across internships and projects.</p>
      </div>

      <div className="win-stack-list">
        {stackCategories.map((category) => (
          <div key={category.name} className="win-card">
            <h3 className="win-card-title">{category.name}</h3>
            <div className="win-tags">
              {category.items.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="win-footer-action">
        <AskOmActionButton
          label="Ask Om about Skills"
          prompt="What programming languages and technologies does Om know?"
          onAskOm={onAskOm}
        />
      </div>
    </div>
  )
}

export function EducationWindowContent({ onAskOm }) {
  return (
    <div className="win-panel win-notes">
      <div className="win-notes-accent" />
      <div className="win-notes-body">
        <p className="win-notes-date">Academics &amp; Credentials</p>
        <h2 className="win-notes-title">Education &amp; Certifications</h2>

        <div className="win-edu-card">
          <h3>B.E. Computer Engineering</h3>
          <p className="win-edu-school">PDEA&apos;s College of Engineering (COEM), Manjari, Pune</p>
          <p className="win-edu-uni">Savitribai Phule Pune University (SPPU)</p>
          <div className="win-edu-meta">
            <span className="win-badge win-badge-amber">Class of 2027 · Aug 2023 – May 2027</span>
          </div>
        </div>

        <div className="win-card">
          <h3 className="win-card-title">Certifications</h3>
          <ul className="win-clean-list">
            <li>Code Unnati – Foundation Program in Python, AI &amp; SAP Chatbot (SAP CSR / Edunet)</li>
            <li>Designing Data Models &amp; Transforming Data in SAP Analytics Cloud (SAP)</li>
            <li>Designing Stories in SAP Analytics Cloud (SAP)</li>
            <li>Deloitte Australia – Data Analytics Job Simulation (Deloitte)</li>
          </ul>
        </div>

        <div className="win-card">
          <h3 className="win-card-title">Hackathons</h3>
          <ul className="win-clean-list">
            <li><strong>Smart India Hackathon (SIH):</strong> National Level 24-hour sprint</li>
            <li><strong>Codelite Hackathon:</strong> Full-stack &amp; algorithmic prototype</li>
          </ul>
        </div>

        <div className="win-footer-action">
          <AskOmActionButton
            label="Ask Om about Education"
            prompt="What is Om's education background and certifications?"
            onAskOm={onAskOm}
          />
        </div>
      </div>
    </div>
  )
}

export function ResumeWindowContent({ onAskOm }) {
  return (
    <div className="win-panel win-resume">
      <div className="win-resume-actions">
        <a
          href="/Om_Shivsharan_Resume.pdf"
          download="Om_Shivsharan_Resume.pdf"
          className="win-download-btn"
        >
          <DownloadIcon />
          <span>Download Resume (PDF)</span>
        </a>
        <a
          href="/Om_Shivsharan_Resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="win-secondary-btn"
        >
          Open PDF
        </a>
      </div>

      <div className="win-resume-sheet">
        <header className="win-resume-header">
          <div>
            <h2>Om Shivsharan</h2>
            <p>Computer Engineering Student | Full-Stack &amp; AI/ML</p>
          </div>
          <span className="win-badge win-badge-red">PDF</span>
        </header>

        <section className="win-resume-section">
          <h4>Contact</h4>
          <p className="win-resume-muted">
            omshivsharan777@gmail.com · +91-7775020684 · Pune, India
          </p>
        </section>

        <section className="win-resume-section">
          <h4>Experience</h4>
          <p className="win-resume-strong">
            Full Stack Developer Intern · BrainyBeam Technologies Pvt. Ltd.
          </p>
          <p className="win-resume-muted">
            May 2025 – Jul 2025 · Django, MySQL, OTP verification, Razorpay checkout, 10+ reusable MVT components.
          </p>
        </section>

        <section className="win-resume-section">
          <h4>Selected Projects</h4>
          <p className="win-resume-muted">
            <strong>Ask-Om</strong> (FastAPI, Pydantic, Groq, React) ·{' '}
            <strong>Crypto Racket</strong> (Python, LSTM, React, TypeScript, Supabase) ·{' '}
            <strong>AI Resume Screening</strong> (Python, Groq, Pydantic, pypdf) ·{' '}
            <strong>E-Commerce App</strong> (Django, MySQL, Razorpay) ·{' '}
            <strong>Sales Forecasting</strong> (Pandas, NumPy, Matplotlib)
          </p>
        </section>

        <section className="win-resume-section">
          <h4>Coding Profiles</h4>
          <p className="win-resume-muted">
            LeetCode <strong>WhileOmSleeps</strong>: 186 solved (52 Easy, 108 Medium, 26 Hard) ·
            Contest rating 1902.38 (Top 4.68%) · Badges: Knight, 100 Days Badge 2026.
          </p>
        </section>

        <section className="win-resume-section">
          <h4>Education</h4>
          <p className="win-resume-strong">B.E. Computer Engineering · Class of 2027</p>
          <p className="win-resume-muted">
            PDEA&apos;s College of Engineering (COEM), Manjari, Pune · SPPU
          </p>
        </section>
      </div>

      <div className="win-footer-action">
        <AskOmActionButton
          label="Ask Om about Resume"
          prompt="Why should we shortlist Om for an AI/ML role?"
          onAskOm={onAskOm}
        />
      </div>
    </div>
  )
}

export function ContactWindowContent({ onAskOm }) {
  return (
    <div className="win-panel win-terminal">
      <div className="win-term-lines">
        <div className="win-term-line">
          <span className="win-term-prompt">om@macbook-pro ~ %</span>{' '}
          <span className="win-term-cmd">whoami</span>
        </div>
        <div className="win-term-out">
          Om Shivsharan — Pune, India
          <br />
          Computer Engineering Student · Full-Stack &amp; AI/ML
        </div>

        <div className="win-term-line">
          <span className="win-term-prompt">om@macbook-pro ~ %</span>{' '}
          <span className="win-term-cmd">cat contact.json</span>
        </div>
        <div className="win-term-out win-term-json">
          {`{
  "email": "omshivsharan777@gmail.com",
  "phone": "+91-7775020684",
  "location": "Pune, India"
}`}
        </div>

        <div className="win-term-line">
          <span className="win-term-prompt">om@macbook-pro ~ %</span>{' '}
          <span className="win-term-cmd">./links.sh</span>
        </div>
        <div className="win-term-links">
          <a href="mailto:omshivsharan777@gmail.com">omshivsharan777@gmail.com</a>
          <a href="tel:+917775020684">+91-7775020684</a>
          <a href="https://github.com/OMSHIVSHARAN" target="_blank" rel="noopener noreferrer">
            github.com/OMSHIVSHARAN
          </a>
          <a href="https://www.linkedin.com/in/om-shivsharan/" target="_blank" rel="noopener noreferrer">
            linkedin.com/in/om-shivsharan
          </a>
          <a href="https://leetcode.com/u/WhileOmSleeps/" target="_blank" rel="noopener noreferrer">
            leetcode.com/u/WhileOmSleeps
          </a>
        </div>

        <div className="win-term-line">
          <span className="win-term-prompt">om@macbook-pro ~ %</span>{' '}
          <span className="win-term-cursor" aria-hidden="true" />
        </div>
      </div>

      <div className="win-footer-action">
        <AskOmActionButton
          label="Ask Om about Profiles"
          prompt="What is Om's LeetCode progress and GitHub activity?"
          onAskOm={onAskOm}
        />
      </div>
    </div>
  )
}
