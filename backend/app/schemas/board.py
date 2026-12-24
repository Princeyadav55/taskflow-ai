
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class BoardCreate(BaseModel):

    name: str = Field(min_length=1, max_length=150)

    description: str | None = Field(
        default=None,
        max_length=500
    )


class BoardUpdate(BaseModel):

    name: str | None = Field(
        default=None,
        min_length=1,
        max_length=150
    )

    description: str | None = Field(
        default=None,
        max_length=500
    )


class BoardResponse(BaseModel):

    id: int
    name: str
    description: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)