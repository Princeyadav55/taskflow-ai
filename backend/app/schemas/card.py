
from datetime import datetime, date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class CardCreate(BaseModel):

    title: str = Field(min_length=1, max_length=200)

    description: str | None = Field(
        default=None,
        max_length=1000
    )

    priority: Literal["Low", "Medium", "High"] = "Medium"

    due_date: date | None = None

    position: int = Field(default=0, ge=0)


class CardUpdate(BaseModel):

    title: str | None = Field(
        default=None,
        min_length=1,
        max_length=200
    )

    description: str | None = Field(
        default=None,
        max_length=1000
    )

    priority: Literal["Low", "Medium", "High"] | None = None

    due_date: date | None = None

    position: int | None = Field(default=None, ge=0)


class CardMove(BaseModel):

    target_list_id: int = Field(gt=0)

    position: int = Field(ge=0)


class CardResponse(BaseModel):

    id: int
    title: str
    description: str | None
    priority: str
    due_date: date | None
    position: int
    list_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)