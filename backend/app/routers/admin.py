from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Pharmacy, Medicine, AvailabilityRequest, Reservation, Inventory
from app.schemas import PharmacyResponse, UserResponse
from app.auth import require_role

router = APIRouter(prefix="/admin", tags=["Admin Portal"])

@router.get("/stats")
def get_admin_stats(
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    users_count = db.query(User).count()
    pharmacies_count = db.query(Pharmacy).count()
    medicines_count = db.query(Medicine).count()
    requests_count = db.query(AvailabilityRequest).count()
    active_reservations = db.query(Reservation).filter(Reservation.status == "ACTIVE").count()

    return {
        "total_users": users_count,
        "total_pharmacies": pharmacies_count,
        "total_medicines_cataloged": medicines_count,
        "total_requests_processed": requests_count,
        "active_temporary_reservations": active_reservations
    }

@router.get("/users")
def get_all_users(
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "role": u.role,
            "created_at": u.created_at
        }
        for u in users
    ]

@router.get("/pharmacies")
def get_all_pharmacies(
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    pharms = db.query(Pharmacy).order_by(Pharmacy.created_at.desc()).all()
    return [
        {
            "id": p.id,
            "name": p.name,
            "address": p.address,
            "latitude": p.latitude,
            "longitude": p.longitude,
            "phone": p.phone,
            "verified": p.verified,
            "inventory_count": len(p.inventory_items)
        }
        for p in pharms
    ]

@router.put("/pharmacies/{id}/verify")
def toggle_pharmacy_verification(
    id: int,
    current_user: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    p = db.query(Pharmacy).filter(Pharmacy.id == id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Pharmacy not found")
    p.verified = not p.verified
    db.commit()
    return {"id": p.id, "name": p.name, "verified": p.verified}
