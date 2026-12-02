from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    notes: str = Field(default="", max_length=5000)
    category: str = Field(default="", max_length=40)
    priority: int = Field(default=2, ge=1, le=3)
    due_date: date | None = None


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    notes: str | None = Field(default=None, max_length=5000)
    category: str | None = Field(default=None, max_length=40)
    priority: int | None = Field(default=None, ge=1, le=3)
    due_date: date | None = None
    is_completed: bool | None = None


class TaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    notes: str
    category: str
    priority: int
    due_date: date | None
    is_completed: bool
    created_at: datetime
    updated_at: datetime
