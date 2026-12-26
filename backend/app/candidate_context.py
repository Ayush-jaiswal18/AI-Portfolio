from pathlib import Path
from threading import Lock

from pydantic import ValidationError

from .schemas import PortfolioContext


class CandidateContextError(Exception):
    pass


class PortfolioContextCache:
    def __init__(self) -> None:
        self._signature: tuple[str, int, int] | None = None
        self._context: PortfolioContext | None = None
        self._lock = Lock()

    def get(self, file_path: Path) -> PortfolioContext:
        path = Path(file_path)
        if not path.is_file():
            raise CandidateContextError("Portfolio context file was not found.")

        try:
            stat = path.stat()
            signature = (str(path.resolve()), stat.st_mtime_ns, stat.st_size)
        except OSError as error:
            raise CandidateContextError(
                "Portfolio context file could not be accessed."
            ) from error

        with self._lock:
            if signature == self._signature and self._context is not None:
                return self._context.model_copy(deep=True)

            try:
                context = PortfolioContext.model_validate_json(
                    path.read_text(encoding="utf-8")
                )
            except (OSError, UnicodeError, ValidationError) as error:
                raise CandidateContextError(
                    "Portfolio context file is invalid."
                ) from error

            self._signature = signature
            self._context = context.model_copy(deep=True)
            return self._context.model_copy(deep=True)
