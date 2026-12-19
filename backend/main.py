"""Ask-Om FastAPI backend and terminal chat CLI."""

import logging
import os
from typing import AsyncGenerator

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Path
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, StreamingResponse
from groq import Groq

from backend.candidate import get_resume_path, load_knowledge_base
from backend.matcher import match_job_description
from backend.memory import conversation_store
from backend.models import (
    CONVERSATION_ID_PATTERN,
    ChatRequest,
    ChatResponse,
    JobMatchRequest,
    JobMatchResponse,
)
from backend.prompts import build_system_prompt

load_dotenv()

MODEL_NAME = "openai/gpt-oss-120b"
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Ask-Om API",
    description="Interactive portfolio assistant for Om Shivsharan",
    version="0.3.0",
)

extra_origins = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://ask-om1-emdyn7sck-omshivsharans-projects.vercel.app",
        "https://ask-om1-qel95shsa-omshivsharans-projects.vercel.app",
        *extra_origins,
    ],
    allow_origin_regex=r"^https://ask-om[a-z0-9-]*\.vercel\.app$",
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Conversation-Id"],
)


def get_groq_client() -> Groq:
    """Return a Groq client; raise HTTPException if API key is missing."""
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key or api_key == "YOUR_GROQ_API_KEY":
        raise HTTPException(
            status_code=500,
            detail="Server misconfiguration: GROQ_API_KEY is not set.",
        )
    return Groq(api_key=api_key)


def _build_chat_messages(
    system_prompt: str,
    history: list[dict[str, str]],
    user_message: str,
) -> list[dict[str, str]]:
    """Assemble LLM messages with grounded system prompt + prior turns + latest query."""
    return [
        {"role": "system", "content": system_prompt},
        *history,
        {"role": "user", "content": user_message},
    ]


@app.get("/")
def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "Ask-Om API"}


@app.get("/resume")
def download_resume() -> FileResponse:
    """Serve the downloadable resume PDF."""
    resume_path = get_resume_path()
    if not resume_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Resume PDF file is not available.",
        )
    return FileResponse(
        path=resume_path,
        media_type="application/pdf",
        filename="Om_Shivsharan_Resume.pdf",
    )


@app.delete("/conversations/{conversation_id}")
def clear_conversation(
    conversation_id: str = Path(..., min_length=1, max_length=64),
) -> dict[str, object]:
    """Clear stored history for a specific conversation ID."""
    if not CONVERSATION_ID_PATTERN.match(conversation_id):
        raise HTTPException(status_code=422, detail="Invalid conversation_id format.")
    cleared = conversation_store.clear(conversation_id)
    return {"conversation_id": conversation_id, "cleared": cleared}


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest) -> ChatResponse:
    try:
        knowledge_base = load_knowledge_base()
    except (FileNotFoundError, ValueError) as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    conversation_id = conversation_store.resolve_id(request.conversation_id)
    history = conversation_store.get_history(conversation_id)
    system_prompt = build_system_prompt(knowledge_base)
    messages = _build_chat_messages(system_prompt, history, request.message)
    client = get_groq_client()

    try:
        completion = client.chat.completions.create(
            model=MODEL_NAME,
            messages=messages,
            temperature=0.3,
            max_tokens=1024,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="Failed to get a response from the AI service.",
        ) from exc

    reply = completion.choices[0].message.content or ""
    conversation_store.append_turn(conversation_id, request.message, reply)
    return ChatResponse(response=reply, conversation_id=conversation_id)


async def stream_chat_response(
    message: str,
    system_prompt: str,
    client: Groq,
    conversation_id: str | None = None,
    history: list[dict[str, str]] | None = None,
) -> AsyncGenerator[str, None]:
    """Yield Server-Sent Events chunks and persist the turn only on clean completion."""
    messages = _build_chat_messages(system_prompt, history or [], message)
    collected_tokens: list[str] = []

    try:
        stream = client.chat.completions.create(
            model=MODEL_NAME,
            messages=messages,
            temperature=0.3,
            max_tokens=1024,
            stream=True,
        )

        for chunk in stream:
            if chunk.choices and chunk.choices[0].delta.content:
                token = chunk.choices[0].delta.content
                collected_tokens.append(token)
                yield f"data: {token}\n\n"

        if conversation_id and collected_tokens:
            conversation_store.append_turn(
                conversation_id,
                message,
                "".join(collected_tokens),
            )

        yield "data: [DONE]\n\n"

    except Exception as exc:
        # Do not persist partial/failed responses into conversation memory.
        logger.exception("Streaming error from Groq API")
        status_code = getattr(exc, "status_code", None)
        if status_code in (413, 429):
            error_msg = "The AI service rate or token limit was exceeded. Please try again shortly."
        else:
            error_msg = "AI service error occurred during streaming."
        yield f"event: error\ndata: {error_msg}\n\n"


@app.post("/chat/stream")
async def chat_stream(request: ChatRequest) -> StreamingResponse:
    """Streaming chat endpoint using Server-Sent Events (SSE) with conversation memory."""
    try:
        knowledge_base = load_knowledge_base()
    except (FileNotFoundError, ValueError) as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    conversation_id = conversation_store.resolve_id(request.conversation_id)
    history = conversation_store.get_history(conversation_id)
    system_prompt = build_system_prompt(knowledge_base)
    client = get_groq_client()

    return StreamingResponse(
        stream_chat_response(
            request.message,
            system_prompt,
            client,
            conversation_id=conversation_id,
            history=history,
        ),
        media_type="text/event-stream",
        headers={"X-Conversation-Id": conversation_id},
    )


@app.post("/match-job", response_model=JobMatchResponse)
def match_job(request: JobMatchRequest) -> JobMatchResponse:
    """Evaluate a pasted job description against Om's verified profile."""
    try:
        knowledge_base = load_knowledge_base()
    except (FileNotFoundError, ValueError) as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    client = get_groq_client()

    try:
        return match_job_description(request.job_description, knowledge_base, client)
    except ValueError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="Failed to analyze job description with the AI service.",
        ) from exc


def cli_chat() -> None:
    """Interactive terminal chat."""
    import sys

    api_key = os.getenv("GROQ_API_KEY")
    if not api_key or api_key == "YOUR_GROQ_API_KEY":
        print("ERROR: Set a valid GROQ_API_KEY in your .env file.")
        sys.exit(1)

    knowledge_base = load_knowledge_base()
    system_prompt = build_system_prompt(knowledge_base)
    client = Groq(api_key=api_key)
    conversation_id = conversation_store.create_id()

    print(f"Ask Om — Interactive Portfolio CLI ({knowledge_base.candidate.name})")
    print("Type 'new' to start a fresh chat, or 'quit'/'exit' to stop.\n")

    while True:
        try:
            user_input = input("You: ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\nGoodbye!")
            break

        if not user_input:
            continue
        if user_input.lower() in ("quit", "exit"):
            print("Goodbye!")
            break
        if user_input.lower() == "new":
            conversation_store.clear(conversation_id)
            conversation_id = conversation_store.create_id()
            print("\nStarted a new conversation.\n")
            continue

        history = conversation_store.get_history(conversation_id)
        messages = _build_chat_messages(system_prompt, history, user_input)

        response = client.chat.completions.create(
            model=MODEL_NAME,
            messages=messages,
            temperature=0.3,
            max_tokens=1024,
        )

        reply = response.choices[0].message.content or ""
        conversation_store.append_turn(conversation_id, user_input, reply)
        print(f"\nAsk Om: {reply}\n")


if __name__ == "__main__":
    cli_chat()
