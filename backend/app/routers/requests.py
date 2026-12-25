from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import (
    User, Pharmacy, Medicine, AvailabilityRequest,
    AvailabilityRequestItem, Reservation, Inventory
)
from app.schemas import (
    AvailabilityRequestCreate, AvailabilityRequestResponse,
    ReservationResponse
)
from app.auth import get_current_user, require_role
from app.services.stock_service import release_expired_reservations, reserve_stock

router = APIRouter(prefix="", tags=["Availability Requests & Reservations"])

@router.post("/availability-requests", response_model=AvailabilityRequestResponse)
def create_availability_request(
    data: AvailabilityRequestCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    pharm = db.query(Pharmacy).filter(Pharmacy.id == data.pharmacy_id).first()
    if not pharm:
        raise HTTPException(status_code=404, detail="Pharmacy not found.")

    req = AvailabilityRequest(
        patient_id=current_user.id,
        pharmacy_id=data.pharmacy_id,
        status="PENDING",
        note=data.note,
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc)
    )
    db.add(req)
    db.flush()

    items_resp = []
    for it in data.items:
        med = db.query(Medicine).filter(Medicine.id == it.medicine_id).first()
        if not med:
            continue
        item_obj = AvailabilityRequestItem(
            request_id=req.id,
            medicine_id=it.medicine_id,
            required_quantity=it.required_quantity,
            unit=it.unit
        )
        db.add(item_obj)
        items_resp.append({
            "medicine_id": med.id,
            "medicine_name": med.name,
            "strength": med.strength,
            "form": med.form,
            "required_quantity": it.required_quantity,
            "unit": it.unit,
            "confirmed_quantity": None
        })

    db.commit()
    db.refresh(req)

    return AvailabilityRequestResponse(
        id=req.id,
        patient_id=req.patient_id,
        patient_name=current_user.name,
        pharmacy_id=req.pharmacy_id,
        pharmacy_name=pharm.name,
        status=req.status,
        note=req.note,
        created_at=req.created_at,
        updated_at=req.updated_at,
        items=items_resp,
        reservation=None
    )

@router.get("/availability-requests", response_model=List[AvailabilityRequestResponse])
def get_availability_requests(
    status_filter: Optional[str] = Query(None, description="PENDING, CONFIRMED, RESERVED, etc."),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    release_expired_reservations(db)

    query = db.query(AvailabilityRequest)

    if current_user.role == "pharmacy":
        pharm = current_user.pharmacy
        if pharm:
            query = query.filter(AvailabilityRequest.pharmacy_id == pharm.id)
    elif current_user.role == "patient":
        query = query.filter(AvailabilityRequest.patient_id == current_user.id)
    # Admin sees all

    if status_filter:
        query = query.filter(AvailabilityRequest.status == status_filter.upper())

    requests = query.order_by(AvailabilityRequest.created_at.desc()).all()

    results = []
    now = datetime.now(timezone.utc).replace(tzinfo=None)

    for r in requests:
        items_list = []
        for it in r.items:
            med = it.medicine
            items_list.append({
                "medicine_id": med.id,
                "medicine_name": med.name,
                "strength": med.strength,
                "form": med.form,
                "required_quantity": it.required_quantity,
                "unit": it.unit,
                "confirmed_quantity": it.confirmed_quantity
            })

        res_data = None
        if r.reservation:
            res = r.reservation
            exp = res.expires_at.replace(tzinfo=None) if res.expires_at else now
            secs_rem = max(0, int((exp - now).total_seconds()))
            res_data = {
                "id": res.id,
                "quantity_reserved": res.quantity_reserved,
                "unit": res.unit,
                "reserved_at": res.reserved_at,
                "expires_at": res.expires_at,
                "status": res.status,
                "seconds_remaining": secs_rem
            }

        results.append(AvailabilityRequestResponse(
            id=r.id,
            patient_id=r.patient_id,
            patient_name=r.patient.name if r.patient else "Patient",
            pharmacy_id=r.pharmacy_id,
            pharmacy_name=r.pharmacy.name if r.pharmacy else "Pharmacy",
            status=r.status,
            note=r.note,
            created_at=r.created_at,
            updated_at=r.updated_at,
            items=items_list,
            reservation=res_data
        ))

    return results

@router.put("/availability-requests/{id}/confirm", response_model=AvailabilityRequestResponse)
def confirm_availability_request(
    id: int,
    current_user: User = Depends(require_role(["pharmacy", "admin"])),
    db: Session = Depends(get_db)
):
    req = db.query(AvailabilityRequest).filter(AvailabilityRequest.id == id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found.")
    if current_user.role != "admin" and (not current_user.pharmacy or req.pharmacy_id != current_user.pharmacy.id):
        raise HTTPException(status_code=403, detail="Not authorized to confirm requests for this pharmacy.")

    req.status = "CONFIRMED"
    req.updated_at = datetime.now(timezone.utc)

    for item in req.items:
        item.confirmed_quantity = item.required_quantity

    db.commit()
    db.refresh(req)

    items_list = [
        {
            "medicine_id": it.medicine.id,
            "medicine_name": it.medicine.name,
            "strength": it.medicine.strength,
            "form": it.medicine.form,
            "required_quantity": it.required_quantity,
            "unit": it.unit,
            "confirmed_quantity": it.confirmed_quantity
        }
        for it in req.items
    ]

    return AvailabilityRequestResponse(
        id=req.id,
        patient_id=req.patient_id,
        patient_name=req.patient.name if req.patient else "Patient",
        pharmacy_id=req.pharmacy_id,
        pharmacy_name=req.pharmacy.name if req.pharmacy else "Pharmacy",
        status=req.status,
        note=req.note,
        created_at=req.created_at,
        updated_at=req.updated_at,
        items=items_list,
        reservation=None
    )

@router.put("/availability-requests/{id}/decline", response_model=AvailabilityRequestResponse)
def decline_availability_request(
    id: int,
    current_user: User = Depends(require_role(["pharmacy", "admin"])),
    db: Session = Depends(get_db)
):
    req = db.query(AvailabilityRequest).filter(AvailabilityRequest.id == id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found.")
    if current_user.role != "admin" and (not current_user.pharmacy or req.pharmacy_id != current_user.pharmacy.id):
        raise HTTPException(status_code=403, detail="Not authorized to decline requests for this pharmacy.")

    req.status = "NOT_AVAILABLE"
    req.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(req)

    items_list = [
        {
            "medicine_id": it.medicine.id,
            "medicine_name": it.medicine.name,
            "strength": it.medicine.strength,
            "form": it.medicine.form,
            "required_quantity": it.required_quantity,
            "unit": it.unit,
            "confirmed_quantity": 0
        }
        for it in req.items
    ]

    return AvailabilityRequestResponse(
        id=req.id,
        patient_id=req.patient_id,
        patient_name=req.patient.name if req.patient else "Patient",
        pharmacy_id=req.pharmacy_id,
        pharmacy_name=req.pharmacy.name if req.pharmacy else "Pharmacy",
        status=req.status,
        note=req.note,
        created_at=req.created_at,
        updated_at=req.updated_at,
        items=items_list,
        reservation=None
    )

@router.post("/reservations", response_model=ReservationResponse)
def create_reservation(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Reserve medicine for 15 minutes after confirmation.
    Locks stock into reserved_stock so other patients cannot claim it.
    """
    req = db.query(AvailabilityRequest).filter(AvailabilityRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found.")
    if current_user.role != "admin" and req.patient_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to reserve this request.")

    if req.status != "CONFIRMED":
        raise HTTPException(
            status_code=400,
            detail=f"Cannot reserve request in status '{req.status}'. Must be CONFIRMED."
        )

    if not req.items:
        raise HTTPException(status_code=400, detail="Request has no items to reserve.")

    # Primary item to reserve
    target_item = req.items[0]

    try:
        reservation = reserve_stock(
            db=db,
            request_id=req.id,
            pharmacy_id=req.pharmacy_id,
            medicine_id=target_item.medicine_id,
            quantity=target_item.required_quantity,
            unit=target_item.unit,
            duration_minutes=15
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    now = datetime.now(timezone.utc).replace(tzinfo=None)
    exp = reservation.expires_at.replace(tzinfo=None) if reservation.expires_at else now
    secs_rem = max(0, int((exp - now).total_seconds()))

    return ReservationResponse(
        id=reservation.id,
        request_id=reservation.request_id,
        pharmacy_id=reservation.pharmacy_id,
        pharmacy_name=reservation.pharmacy.name,
        medicine_id=reservation.medicine_id,
        medicine_name=f"{reservation.medicine.name} {reservation.medicine.strength} {reservation.medicine.form}",
        quantity_reserved=reservation.quantity_reserved,
        unit=reservation.unit,
        reserved_at=reservation.reserved_at,
        expires_at=reservation.expires_at,
        status=reservation.status,
        seconds_remaining=secs_rem
    )

@router.get("/reservations/{id}", response_model=ReservationResponse)
def get_reservation(id: int, db: Session = Depends(get_db)):
    release_expired_reservations(db)

    res = db.query(Reservation).filter(Reservation.id == id).first()
    if not res:
        raise HTTPException(status_code=404, detail="Reservation not found.")

    now = datetime.now(timezone.utc).replace(tzinfo=None)
    exp = res.expires_at.replace(tzinfo=None) if res.expires_at else now
    secs_rem = max(0, int((exp - now).total_seconds()))

    return ReservationResponse(
        id=res.id,
        request_id=res.request_id,
        pharmacy_id=res.pharmacy_id,
        pharmacy_name=res.pharmacy.name,
        medicine_id=res.medicine_id,
        medicine_name=f"{res.medicine.name} {res.medicine.strength} {res.medicine.form}",
        quantity_reserved=res.quantity_reserved,
        unit=res.unit,
        reserved_at=res.reserved_at,
        expires_at=res.expires_at,
        status=res.status,
        seconds_remaining=secs_rem
    )
