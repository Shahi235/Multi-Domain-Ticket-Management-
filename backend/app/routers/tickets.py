from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Ticket
from app.schemas import Domain, Priority, Status, TicketCreate, TicketRead, TicketSummary, TicketUpdate

router = APIRouter(prefix="/tickets", tags=["tickets"])


@router.get("/summary", response_model=TicketSummary)
def get_ticket_summary(db: Session = Depends(get_db)) -> TicketSummary:
    total = db.query(func.count(Ticket.id)).scalar() or 0

    domain_rows = (
        db.query(Ticket.domain, func.count(Ticket.id)).group_by(Ticket.domain).all()
    )
    tickets_per_domain = {row[0]: int(row[1]) for row in domain_rows}

    status_rows = (
        db.query(Ticket.status, func.count(Ticket.id)).group_by(Ticket.status).all()
    )
    tickets_per_status = {row[0]: int(row[1]) for row in status_rows}

    for d in Domain:
        tickets_per_domain.setdefault(d.value, 0)
    for s in Status:
        tickets_per_status.setdefault(s.value, 0)

    high_priority_count = (
        db.query(func.count(Ticket.id))
        .filter(Ticket.priority.in_([Priority.HIGH.value, Priority.CRITICAL.value]))
        .scalar()
        or 0
    )

    return TicketSummary(
        total_tickets=int(total),
        tickets_per_domain=dict(sorted(tickets_per_domain.items())),
        tickets_per_status=dict(sorted(tickets_per_status.items())),
        high_priority_count=int(high_priority_count),
    )


@router.get("", response_model=list[TicketRead])
def list_tickets(
    db: Session = Depends(get_db),
    domain: Domain | None = Query(None, description="Filter by domain"),
    priority: Priority | None = Query(None, description="Filter by priority"),
    status_filter: Status | None = Query(None, alias="status", description="Filter by status"),
    search: str | None = Query(
        None,
        max_length=200,
        description="Case-insensitive search in title",
    ),
) -> list[Ticket]:
    q = db.query(Ticket).order_by(Ticket.created_at.desc())
    if domain is not None:
        q = q.filter(Ticket.domain == domain.value)
    if priority is not None:
        q = q.filter(Ticket.priority == priority.value)
    if status_filter is not None:
        q = q.filter(Ticket.status == status_filter.value)
    if search is not None and (term := search.strip()):
        q = q.filter(Ticket.title.ilike(f"%{term}%"))
    return list(q.all())


@router.post("", response_model=TicketRead, status_code=status.HTTP_201_CREATED)
def create_ticket(payload: TicketCreate, db: Session = Depends(get_db)) -> Ticket:
    ticket = Ticket(
        title=payload.title,
        description=payload.description,
        domain=payload.domain.value,
        priority=payload.priority.value,
        status=payload.status.value,
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return ticket


@router.get("/{ticket_id}", response_model=TicketRead)
def get_ticket(ticket_id: int, db: Session = Depends(get_db)) -> Ticket:
    ticket = db.get(Ticket, ticket_id)
    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with id {ticket_id} not found",
        )
    return ticket


@router.patch("/{ticket_id}", response_model=TicketRead)
def update_ticket(
    ticket_id: int, payload: TicketUpdate, db: Session = Depends(get_db)
) -> Ticket:
    ticket = db.get(Ticket, ticket_id)
    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with id {ticket_id} not found",
        )
    updated = False
    if "status" in payload.model_fields_set:
        if payload.status is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="status cannot be null when provided",
            )
        ticket.status = payload.status.value
        updated = True
    if "priority" in payload.model_fields_set:
        if payload.priority is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="priority cannot be null when provided",
            )
        ticket.priority = payload.priority.value
        updated = True
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields to update; provide status and/or priority",
        )
    db.commit()
    db.refresh(ticket)
    return ticket


@router.delete("/{ticket_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ticket(ticket_id: int, db: Session = Depends(get_db)) -> None:
    ticket = db.get(Ticket, ticket_id)
    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with id {ticket_id} not found",
        )
    db.delete(ticket)
    db.commit()
