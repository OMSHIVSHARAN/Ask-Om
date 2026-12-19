# Ask-Om

Interactive AI-powered portfolio for **Om Shivsharan**. Recruiters can explore a desktop-style portfolio, ask follow-up questions in real time with conversation memory, paste a job description for an evidence-based role fit assessment, and download the resume PDF.

**Live Demo:** https://ask-om1-emdyn7sck-omshivsharans-projects.vercel.app/

## Features

- **Structured Knowledge Base:** Verified multi-file JSON profile under `data/` (`candidate.json`, `projects.json`, `github_data.json`, `leetcode_data.json`, `linkedin_data.json`) validated at load time with Pydantic v2.
- **Grounded Q&A & Follow-Up Memory:** Multi-turn conversation memory keyed by `conversation_id` across both `POST /chat` and `POST /chat/stream` (SSE), while keeping the verified profile as the single source of truth.
- **Evidence-Based Job Description Match (`POST /match-job`):** Compares any pasted job description against actual profile evidence and classifies requirements as `verified_match`, `partial_or_related`, `not_found`, or `not_verified` (no arbitrary percentage score).
- **Downloadable Resume (`GET /resume`):** Serves `data/Om_Shivsharan_Resume.pdf` (also mirrored in `frontend/public/` for static download).
- **Interactive Desktop Portfolio (`frontend/`):** Draggable, minimizable, maximizable windows, Dock, desktop shortcuts, streaming chat UI with **New Chat** isolation, and a dedicated **Job Description Match** window.

## Tech Stack

- **Backend:** Python 3.11, FastAPI, Uvicorn, Pydantic v2, Groq SDK (`openai/gpt-oss-120b`), `python-dotenv`
- **Frontend:** React 19, Vite 8, CSS3
- **Testing & Linting:** `pytest`, `httpx`, `oxlint`

## API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | Health check |
| `GET` | `/resume` | Download `Om_Shivsharan_Resume.pdf` |
| `POST` | `/chat` | Send a message with optional `conversation_id`; returns `{ response, conversation_id }` |
| `POST` | `/chat/stream` | SSE streaming chat with optional `conversation_id` (returned in `X-Conversation-Id` header) |
| `DELETE` | `/conversations/{conversation_id}` | Clear stored memory for a conversation |
| `POST` | `/match-job` | Structured, evidence-based analysis of a pasted job description |

## Architecture Notes

- **Why structured JSON instead of RAG?** The entire verified profile is compact (~20 KB) and fits reliably inside the prompt context window with deterministic grounding and zero retrieval infrastructure overhead.
- **Conversation memory (`backend/memory.py`):** Thread-safe in-memory store with `OrderedDict` LRU eviction (`MAX_CONVERSATIONS = 200`) and a sliding window (`MAX_HISTORY_MESSAGES = 12`, i.e., 6 recent turns). Earlier assistant messages are used only to resolve follow-up references—never to override verified facts. Failed streams never write partial replies to history.
  - *Limitations:* Memory resets on server restart and is single-process only.
- **Snapshot transparency:** GitHub and LeetCode stats are dated stored snapshots (`2026-12-19`), not live runtime scraping. LinkedIn is explicitly recorded as `not_publicly_accessible`.

## Project Structure

```text
Ask-Om/
├── backend/
│   ├── candidate.py       # Multi-file JSON loader & validator
│   ├── main.py            # FastAPI endpoints & terminal CLI
│   ├── matcher.py         # Evidence-based JD matching module
│   ├── memory.py          # In-memory conversation store
│   ├── models.py          # Pydantic v2 schemas
│   └── prompts.py         # Grounded chat & JD match prompts
├── data/
│   ├── candidate.json
│   ├── projects.json
│   ├── github_data.json
│   ├── leetcode_data.json
│   ├── linkedin_data.json
│   └── Om_Shivsharan_Resume.pdf
├── frontend/
│   ├── public/Om_Shivsharan_Resume.pdf
│   └── src/components/
│       ├── ChatWindow.jsx
│       ├── DesktopCanvas.jsx
│       ├── Dock.jsx
│       ├── Icons.jsx
│       ├── JobMatchWindow.jsx
│       ├── DesktopWindow.jsx
│       ├── TopBar.jsx
│       └── WindowContents.jsx
└── tests/
    ├── test_api.py
    ├── test_knowledge_base.py
    ├── test_match_job.py
    └── test_streaming.py
```

## Running Locally

Create a `.env` file in the project root with your Groq key:

```env
GROQ_API_KEY=your_groq_api_key_here
```

Start the backend:

```powershell
.venv\Scripts\uvicorn.exe backend.main:app --reload
```

Start the frontend:

```powershell
npm --prefix frontend run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://127.0.0.1:8000`
- Swagger UI: `http://127.0.0.1:8000/docs`

## Testing & Verification

```powershell
# Backend test suite
.venv\Scripts\python.exe -m pytest tests/test_api.py tests/test_streaming.py tests/test_knowledge_base.py tests/test_memory.py tests/test_match_job.py -v

# Frontend lint & build
npm --prefix frontend run lint
npm --prefix frontend run build
```
