from datetime import datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field, field_validator


class Domain(str, Enum):
    ENGINEERING = "Engineering"
    DEVOPS = "DevOps"
    HR = "HR"
    IT = "IT"
    FINANCE = "Finance"


class Priority(str, Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"
    CRITICAL = "Critical"


class Status(str, Enum):
    OPEN = "Open"
    IN_PROGRESS = "In Progress"
    CLOSED = "Closed"


class TicketBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255, description="Ticket title")
    description: str = Field(..., min_length=1, description="Ticket description")
    domain: Domain
    priority: Priority
    status: Status = Status.OPEN

    @field_validator("title", "description")
    @classmethod
    def strip_not_empty(cls, v: str) -> str:
        s = v.strip()
        if not s:
            raise ValueError("must not be empty or whitespace only")
        return s


class TicketCreate(TicketBase):
    pass


class TicketUpdate(BaseModel):
    status: Status | None = None
    priority: Priority | None = None

    @field_validator("status", "priority", mode="before")
    @classmethod
    def reject_empty_string(cls, v):
        if v == "":
            raise ValueError("invalid empty value")
        return v


class TicketRead(TicketBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class TicketSummary(BaseModel):
    total_tickets: int
    tickets_per_domain: dict[str, int]
    tickets_per_status: dict[str, int]
    high_priority_count: int
