"""Lightweight in-memory conversation store for Ask-Om.

Design note:
    An in-memory store with thread locking and LRU eviction keeps local setup
    zero-dependency (no Redis or database required) while preventing unbounded
    memory or token growth.

Limitations:
    - Histories live only in process memory and reset on server restart.
    - Not shared across multiple worker processes.
"""

from collections import OrderedDict
from threading import Lock
from uuid import uuid4

MAX_HISTORY_MESSAGES = 12  # Up to 6 recent user/assistant turns
MAX_CONVERSATIONS = 200


class ConversationStore:
    """Thread-safe in-memory mapping of conversation_id -> ordered message list."""

    def __init__(
        self,
        max_history_messages: int = MAX_HISTORY_MESSAGES,
        max_conversations: int = MAX_CONVERSATIONS,
    ) -> None:
        self._max_history_messages = max_history_messages
        self._max_conversations = max_conversations
        self._store: OrderedDict[str, list[dict[str, str]]] = OrderedDict()
        self._lock = Lock()

    def create_id(self) -> str:
        """Generate a unique URL-safe conversation identifier."""
        return f"conv_{uuid4().hex}"

    def resolve_id(self, conversation_id: str | None) -> str:
        """Return the supplied ID or generate a fresh one when omitted."""
        return conversation_id if conversation_id else self.create_id()

    def get_history(self, conversation_id: str) -> list[dict[str, str]]:
        """Return a shallow copy of the stored messages for a conversation."""
        with self._lock:
            history = self._store.get(conversation_id)
            if not history:
                return []
            self._store.move_to_end(conversation_id)
            return [dict(msg) for msg in history]

    def append_turn(
        self,
        conversation_id: str,
        user_message: str,
        assistant_message: str,
    ) -> None:
        """Store a completed user/assistant turn and enforce sliding window limits."""
        with self._lock:
            history = self._store.get(conversation_id)
            if history is None:
                history = []
                self._store[conversation_id] = history

            history.append({"role": "user", "content": user_message})
            history.append({"role": "assistant", "content": assistant_message})

            if len(history) > self._max_history_messages:
                del history[: len(history) - self._max_history_messages]

            self._store.move_to_end(conversation_id)

            while len(self._store) > self._max_conversations:
                self._store.popitem(last=False)

    def clear(self, conversation_id: str) -> bool:
        """Delete a conversation's stored history. Returns True if it existed."""
        with self._lock:
            return self._store.pop(conversation_id, None) is not None

    def reset_all(self) -> None:
        """Remove all stored conversations (useful in automated tests)."""
        with self._lock:
            self._store.clear()


conversation_store = ConversationStore()
