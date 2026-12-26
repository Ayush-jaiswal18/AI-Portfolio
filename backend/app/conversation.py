import secrets
import time
from dataclasses import dataclass, field
from threading import Lock


@dataclass
class _Conversation:
    history: list[dict[str, str]] = field(default_factory=list)
    last_active: float = 0


class ConversationManager:
    def __init__(self, ttl_seconds: int = 1800, max_turns: int = 6) -> None:
        if ttl_seconds <= 0 or max_turns <= 0:
            raise ValueError("Conversation limits must be positive.")
        self._ttl_seconds = ttl_seconds
        self._max_messages = max_turns * 2
        self._conversations: dict[str, _Conversation] = {}
        self._lock = Lock()

    def _remove_expired(self, now: float) -> None:
        expired_ids = [
            session_id
            for session_id, conversation in self._conversations.items()
            if now - conversation.last_active >= self._ttl_seconds
        ]
        for session_id in expired_ids:
            del self._conversations[session_id]

    def create_session(self) -> str:
        now = time.monotonic()
        with self._lock:
            self._remove_expired(now)
            session_id = secrets.token_urlsafe(32)
            self._conversations[session_id] = _Conversation(last_active=now)
            return session_id

    def get_history(self, session_id: str) -> list[dict[str, str]] | None:
        now = time.monotonic()
        with self._lock:
            self._remove_expired(now)
            conversation = self._conversations.get(session_id)
            if conversation is None:
                return None

            conversation.last_active = now
            return [message.copy() for message in conversation.history]

    def add_exchange(self, session_id: str, question: str, answer: str) -> None:
        now = time.monotonic()
        with self._lock:
            conversation = self._conversations.get(session_id)
            if conversation is None:
                conversation = _Conversation()
                self._conversations[session_id] = conversation

            conversation.history.extend(
                [
                    {"role": "user", "content": question},
                    {"role": "assistant", "content": answer},
                ]
            )
            conversation.history = conversation.history[-self._max_messages :]
            conversation.last_active = now

    def reset(self, session_id: str) -> None:
        with self._lock:
            self._conversations.pop(session_id, None)
