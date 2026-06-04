from datetime import datetime

from pydantic import BaseModel, field_validator


class RegisterRequest(BaseModel):
    username: str
    email: str | None = None
    password: str

    @field_validator("username")
    @classmethod
    def username_length(cls, v: str) -> str:
        if not 3 <= len(v) <= 50:
            raise ValueError("Username must be 3–50 characters")
        return v

    @field_validator("password")
    @classmethod
    def password_length(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v


class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    id: int
    username: str
    email: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class UpdateProfileRequest(BaseModel):
    username: str | None = None
    email: str | None = None
    password: str | None = None
    current_password: str | None = None
