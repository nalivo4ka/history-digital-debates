class AppException(Exception):
    def __init__(self, error_code: str, detail: str) -> None:
        self.error_code = error_code
        self.detail = detail
        super().__init__(detail)


class SessionNotFoundException(AppException):
    def __init__(self, session_id: str) -> None:
        super().__init__("SESSION_NOT_FOUND", f"Session '{session_id}' not found")


class CharacterNotFoundException(AppException):
    def __init__(self, character_id: int) -> None:
        super().__init__("CHARACTER_NOT_FOUND", f"Character with id '{character_id}' not found")


class LLMUnavailableException(AppException):
    def __init__(self) -> None:
        super().__init__("LLM_UNAVAILABLE", "LLM service is temporarily unavailable")


class UserAlreadyExistsException(AppException):
    def __init__(self, username: str) -> None:
        super().__init__("USER_ALREADY_EXISTS", f"User '{username}' already exists")


class InvalidCredentialsException(AppException):
    def __init__(self) -> None:
        super().__init__("INVALID_CREDENTIALS", "Invalid username or password")
