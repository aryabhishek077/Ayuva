from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import (
    User, PatientProfile, Prescription, PrescriptionItem,
    Medicine, Pharmacy, Inventory
)
from app.schemas import (
    PrescriptionCreate, PrescriptionResponse, PrescriptionItemCreate,
    PrescriptionItemResponse, MedicineResponse, PrescriptionPharmacyMatch, PharmacyResponse
)
from app.auth import get_current_user, require_role
from app.services.routing import haversine_distance, get_osrm_route
from app.services.stock_service import release_expired_reservations

router = APIRouter(prefix="/prescriptions", tags=["Prescriptions"])

@router.post("", response_model=PrescriptionResponse)
def create_prescription(
    data: PrescriptionCreate,
    current_user: User = Depends(require_role(["patient", "admin"])),
    db: Session = Depends(get_db)
):
    profile = db.query(PatientProfile).filter(PatientProfile.user_id == current_user.id).first()
    if not profile:
        profile = PatientProfile(user_id=current_user.id)
        db.add(profile)
        db.flush()

    prescription = Prescription(
        patient_id=profile.id,
        title=data.title,
        doctor_name=data.doctor_name,
        file_url=data.file_url or "/demo-prescription.pdf",
        created_at=datetime.now(timezone.utc)
    )
    db.add(prescription)
    db.flush()

    for item_data in data.items:
        item = PrescriptionItem(
            prescription_id=prescription.id,
            medicine_id=item_data.medicine_id,
            required_quantity=item_data.required_quantity,
            unit=item_data.unit
        )
        db.add(item)

    db.commit()
    db.refresh(prescription)

    return PrescriptionResponse(
        id=prescription.id,
        patient_id=prescription.patient_id,
        title=prescription.title,
        doctor_name=prescription.doctor_name,
        file_url=prescription.file_url,
        created_at=prescription.created_at,
        items=[
            PrescriptionItemResponse(
                id=it.id,
                medicine=MedicineResponse.model_validate(it.medicine),
                required_quantity=it.required_quantity,
                unit=it.unit
            )
            for it in prescription.items
        ]
    )

@router.get("", response_model=List[PrescriptionResponse])
def get_prescriptions(
    current_user: User = Depends(require_role(["patient", "admin"])),
    db: Session = Depends(get_db)
):
    profile = db.query(PatientProfile).filter(PatientProfile.user_id == current_user.id).first()
    if not profile:
        return []

    prescriptions = (
        db.query(Prescription)
        .filter(Prescription.patient_id == profile.id)
        .order_by(Prescription.created_at.desc())
        .all()
    )

    results = []
    for p in prescriptions:
        results.append(PrescriptionResponse(
            id=p.id,
            patient_id=p.patient_id,
            title=p.title,
            doctor_name=p.doctor_name,
            file_url=p.file_url,
            created_at=p.created_at,
            items=[
                PrescriptionItemResponse(
                    id=it.id,
                    medicine=MedicineResponse.model_validate(it.medicine),
                    required_quantity=it.required_quantity,
                    unit=it.unit
                )
                for it in p.items
            ]
        ))
    return results

@router.get("/{id}", response_model=PrescriptionResponse)
def get_prescription_by_id(
    id: int,
    current_user: User = Depends(require_role(["patient", "admin"])),
    db: Session = Depends(get_db)
):
    p = db.query(Prescription).filter(Prescription.id == id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Prescription not found")
    if current_user.role != "admin":
        profile = db.query(PatientProfile).filter(PatientProfile.user_id == current_user.id).first()
        if not profile or p.patient_id != profile.id:
            raise HTTPException(status_code=403, detail="Not authorized to view this prescription")

    return PrescriptionResponse(
        id=p.id,
        patient_id=p.patient_id,
        title=p.title,
        doctor_name=p.doctor_name,
        file_url=p.file_url,
        created_at=p.created_at,
        items=[
            PrescriptionItemResponse(
                id=it.id,
                medicine=MedicineResponse.model_validate(it.medicine),
                required_quantity=it.required_quantity,
                unit=it.unit
            )
            for it in p.items
        ]
    )

@router.post("/{id}/items", response_model=PrescriptionItemResponse)
def add_prescription_item(
    id: int,
    item_in: PrescriptionItemCreate,
    current_user: User = Depends(require_role(["patient", "admin"])),
    db: Session = Depends(get_db)
):
    p = db.query(Prescription).filter(Prescription.id == id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Prescription not found")
    if current_user.role != "admin":
        profile = db.query(PatientProfile).filter(PatientProfile.user_id == current_user.id).first()
        if not profile or p.patient_id != profile.id:
            raise HTTPException(status_code=403, detail="Not authorized to modify this prescription")

    med = db.query(Medicine).filter(Medicine.id == item_in.medicine_id).first()
    if not med:
        raise HTTPException(status_code=404, detail="Medicine not found")

    item = PrescriptionItem(
        prescription_id=p.id,
        medicine_id=item_in.medicine_id,
        required_quantity=item_in.required_quantity,
        unit=item_in.unit
    )
    db.add(item)
    db.commit()
    db.refresh(item)

    return PrescriptionItemResponse(
        id=item.id,
        medicine=MedicineResponse.model_validate(med),
        required_quantity=item.required_quantity,
        unit=item.unit
    )

@router.get("/{id}/pharmacy-matches", response_model=List[PrescriptionPharmacyMatch])
def get_prescription_pharmacy_matches(
    id: int,
    patient_lat: Optional[float] = Query(default=12.9680),
    patient_lon: Optional[float] = Query(default=77.6400),
    db: Session = Depends(get_db)
):
    """
    Calculate multi-item prescription fulfilment across all pharmacies in demo cluster.
    Ranked by:
    1. Complete match / Highest Prescription Fulfilment %
    2. Highest Quantity Fulfilment %
    3. Lowest Travel Time / Road Distance
    """
    release_expired_reservations(db)

    p = db.query(Prescription).filter(Prescription.id == id).first()
    if not p or not p.items:
        raise HTTPException(status_code=404, detail="Prescription not found or has no items.")

    total_required_items = len(p.items)
    pharmacies = db.query(Pharmacy).filter(Pharmacy.verified == True).all()

    match_results = []

    for pharm in pharmacies:
        # Haversine filter
        hav_dist = haversine_distance(patient_lat, patient_lon, pharm.latitude, pharm.longitude)
        if hav_dist > 25.0: # Keep within demo cluster
            continue

        fulfilled_count = 0
        quantity_fulfilment_sum = 0.0
        missing = []

        for req_item in p.items:
            inv = (
                db.query(Inventory)
                .filter(
                    Inventory.pharmacy_id == pharm.id,
                    Inventory.medicine_id == req_item.medicine_id
                )
                .first()
            )
            avail_stock = (inv.total_stock or 0) - (inv.reserved_stock or 0) if inv else 0

            if avail_stock > 0:
                fulfilled_count += 1
                # Ratio min(avail / req, 1.0)
                ratio = min(avail_stock / float(req_item.required_quantity or 1), 1.0)
                quantity_fulfilment_sum += ratio
            else:
                missing.append(f"{req_item.medicine.name} {req_item.medicine.strength} {req_item.medicine.form}")

        med_match_pct = round((fulfilled_count / float(total_required_items)) * 100.0, 1)
        qty_match_pct = round((quantity_fulfilment_sum / float(total_required_items)) * 100.0, 1)

        # Fetch road distance and travel time via OSRM
        route_data = get_osrm_route(patient_lat, patient_lon, pharm.latitude, pharm.longitude)

        pharm_resp = PharmacyResponse(
            id=pharm.id,
            name=pharm.name,
            address=pharm.address,
            latitude=pharm.latitude,
            longitude=pharm.longitude,
            phone=pharm.phone,
            verified=pharm.verified,
            distance_km=hav_dist,
            road_distance_km=route_data["road_distance_km"],
            estimated_travel_time_mins=route_data["travel_time_mins"]
        )

        match_results.append(PrescriptionPharmacyMatch(
            pharmacy=pharm_resp,
            medicine_match_percentage=med_match_pct,
            quantity_fulfilment_percentage=qty_match_pct,
            total_required_items=total_required_items,
            fulfilled_items=fulfilled_count,
            missing_medicines=missing,
            is_complete_match=(fulfilled_count == total_required_items),
            road_distance_km=route_data["road_distance_km"],
            travel_time_mins=route_data["travel_time_mins"]
        ))

    # Sort results:
    # 1. Complete match first
    # 2. Highest medicine match %
    # 3. Highest quantity fulfilment %
    # 4. Lowest travel time / road distance
    match_results.sort(
        key=lambda x: (
            -1 if x.is_complete_match else 0,
            -x.medicine_match_percentage,
            -x.quantity_fulfilment_percentage,
            x.travel_time_mins or 999.0
        )
    )

    return match_results
