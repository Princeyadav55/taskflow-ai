
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class BoardListCreate(BaseModel):

    name: str = Field(min_length=1, max_length=150)

    position: int = Field(default=0, ge=0)


class BoardListUpdate(BaseModel):

    name: str | None = Field(
        default=None,
        min_length=1,
        max_length=150
    )

    position: int | None = Field(
        default=None,
        ge=0
    )


class BoardListResponse(BaseModel):

    id: int
    name: str
    position: int
    board_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)