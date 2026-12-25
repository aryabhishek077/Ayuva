from datetime import datetime, timezone
import logging
from sqlalchemy.orm import Session
from app.models import Reservation, Inventory, AvailabilityRequest

logger = logging.getLogger("ayuva.stock_service")

def release_expired_reservations(db: Session):
    """
    Find all active reservations whose expires_at timestamp has passed.
    Release the reserved stock back to available stock and update statuses.
    """
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    # Filter active reservations where expiration is in the past
    expired_reservations = (
        db.query(Reservation)
        .filter(
            Reservation.status == "ACTIVE",
            Reservation.expires_at <= now
        )
        .all()
    )

    released_count = 0
    for res in expired_reservations:
        res.status = "EXPIRED"

        # Update the associated request status
        if res.request:
            res.request.status = "EXPIRED"

        # Release stock in inventory
        inv = (
            db.query(Inventory)
            .filter(
                Inventory.pharmacy_id == res.pharmacy_id,
                Inventory.medicine_id == res.medicine_id
            )
            .first()
        )
        if inv:
            inv.reserved_stock = max(0, (inv.reserved_stock or 0) - res.quantity_reserved)
            logger.info(
                f"Released {res.quantity_reserved} {res.unit} of medicine_id={res.medicine_id} "
                f"back to pharmacy_id={res.pharmacy_id}. New reserved_stock={inv.reserved_stock}"
            )
        released_count += 1

    if released_count > 0:
        db.commit()
    return released_count

def reserve_stock(
    db: Session,
    request_id: int,
    pharmacy_id: int,
    medicine_id: int,
    quantity: int,
    unit: str,
    duration_minutes: int = 15
) -> Reservation:
    """
    Verify available stock and lock reserved quantity for 15 minutes.
    """
    release_expired_reservations(db)

    inv = (
        db.query(Inventory)
        .filter(
            Inventory.pharmacy_id == pharmacy_id,
            Inventory.medicine_id == medicine_id
        )
        .first()
    )
    if not inv:
        raise ValueError("Medicine not found in pharmacy inventory.")

    available = (inv.total_stock or 0) - (inv.reserved_stock or 0)
    if available < quantity:
        raise ValueError(
            f"Insufficient available stock to reserve. Requested {quantity} {unit}, but only {available} {inv.unit} available."
        )

    # Lock stock
    inv.reserved_stock = (inv.reserved_stock or 0) + quantity

    from datetime import timedelta
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    expires_at = now + timedelta(minutes=duration_minutes)

    reservation = Reservation(
        request_id=request_id,
        pharmacy_id=pharmacy_id,
        medicine_id=medicine_id,
        quantity_reserved=quantity,
        unit=unit,
        reserved_at=now,
        expires_at=expires_at,
        status="ACTIVE"
    )
    db.add(reservation)

    req = db.query(AvailabilityRequest).filter(AvailabilityRequest.id == request_id).first()
    if req:
        req.status = "RESERVED"

    db.commit()
    db.refresh(reservation)
    return reservation
