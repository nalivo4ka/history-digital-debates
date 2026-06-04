from pydantic import BaseModel


class CharacterResponse(BaseModel):
    id: int
    full_name: str
    era: str
    bio_short: str | None
    portrait_url: str | None

    model_config = {"from_attributes": True}
