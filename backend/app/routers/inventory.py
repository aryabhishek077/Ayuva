from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.database import get_db
from app.models import Medicine, Inventory, Pharmacy, Sale, User
from app.schemas import (
    PharmacySearchResult, PharmacyResponse, MedicineResponse,
    InventoryCreate, InventoryUpdate, InventoryResponse, SaleCreate
)
from app.auth import get_current_user, require_role
from app.services.routing import haversine_distance, get_osrm_route
from app.services.stock_service import release_expired_reservations
from app.services.places_service import sync_or_get_pharmacies

router = APIRouter(prefix="/inventory", tags=["Inventory & Medicine Finder"])

@router.get("/search", response_model=List[PharmacySearchResult])
def search_medicine_inventory(
    query: Optional[str] = Query(None, description="Search term for medicine name"),
    strength: Optional[str] = Query(None, description="e.g. 500mg"),
    form: Optional[str] = Query(None, description="e.g. Tablet, Capsule, Syrup"),
    user_lat: Optional[float] = Query(None, description="Patient actual latitude", ge=-90.0, le=90.0),
    user_lon: Optional[float] = Query(None, description="Patient actual longitude", ge=-180.0, le=180.0),
    latitude: Optional[float] = Query(None, description="Alias for user_lat", ge=-90.0, le=90.0),
    longitude: Optional[float] = Query(None, description="Alias for user_lon", ge=-180.0, le=180.0),
    radius: float = Query(2.0, description="Search radius in kilometers", ge=0.5, le=50.0),
    db: Session = Depends(get_db)
):
    """
    Dynamically search for real pharmacies near the user's ACTUAL current coordinates.
    Strictly filters out pharmacies further than radius (default 2 km).
    Matches with demo inventory when available; otherwise labels as
    'Availability requires confirmation' or 'Not available in demo inventory'
    without falsely claiming stock.
    """
    actual_lat = user_lat if user_lat is not None else latitude
    actual_lon = user_lon if user_lon is not None else longitude

    if actual_lat is None or actual_lon is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Latitude and longitude coordinates are required for nearby pharmacy search."
        )

    release_expired_reservations(db)

    # 1. Match Medicine by Compound parameters (Name + Strength + Form)
    med_query = db.query(Medicine)
    if query:
        q_term = f"%{query.strip().lower()}%"
        med_query = med_query.filter(
            or_(
                Medicine.name.ilike(q_term),
                Medicine.generic_name.ilike(q_term)
            )
        )
    if strength:
        med_query = med_query.filter(Medicine.strength.ilike(f"%{strength.strip()}%"))
    if form:
        med_query = med_query.filter(Medicine.form.ilike(f"%{form.strip()}%"))

    target_med = med_query.first()
    if not target_med:
        # Only fall back when no specific medicine filter was supplied
        if query or strength or form:
            return []
        target_med = db.query(Medicine).first()
        if not target_med:
            return []

    # 2. Discover real nearby pharmacies around user's exact coordinates
    nearby_pharmacies_data = sync_or_get_pharmacies(db, actual_lat, actual_lon, radius)

    # Strict Haversine distance filtering: only include pharmacies <= radius (default 2 km)
    filtered = []
    for p in nearby_pharmacies_data:
        dist = haversine_distance(actual_lat, actual_lon, p["latitude"], p["longitude"])
        if dist <= radius:
            p["distance_km"] = dist
            filtered.append(p)

    # Sort strictly by Haversine proximity: Nearest -> Farthest
    filtered.sort(key=lambda x: x["distance_km"])

    results = []
    for idx, p_data in enumerate(filtered):
        hav_dist = round(p_data["distance_km"], 2)
        pharm_id = p_data["id"]
        pharm_lat = p_data["latitude"]
        pharm_lon = p_data["longitude"]

        # Check demo inventory for this pharmacy and compound medicine
        inv = (
            db.query(Inventory)
            .filter(
                Inventory.pharmacy_id == pharm_id,
                Inventory.medicine_id == target_med.id
            )
            .first()
        )

        if idx < 8:
            route_data = get_osrm_route(actual_lat, actual_lon, pharm_lat, pharm_lon)
        else:
            route_data = {
                "road_distance_km": round(hav_dist * 1.25, 2),
                "travel_time_mins": round(hav_dist * 2.2, 1),
                "route_geometry": [[actual_lon, actual_lat], [pharm_lon, pharm_lat]]
            }

        pharm_resp = PharmacyResponse(
            id=pharm_id,
            name=p_data["name"],
            address=p_data["address"],
            latitude=pharm_lat,
            longitude=pharm_lon,
            phone=p_data.get("phone", "+91 98450 11223"),
            verified=p_data.get("verified", True),
            distance_km=hav_dist,
            road_distance_km=route_data["road_distance_km"],
            estimated_travel_time_mins=route_data["travel_time_mins"]
        )

        if inv and inv.available_stock > 0:
            # Pharmacy exists in demo database with active simulated stock
            available = inv.available_stock
            total = inv.total_stock
            reserved = inv.reserved_stock
            unit = inv.unit
            is_avail = True
            status_label = "Available" if available > 5 else "Low Stock"
            proto_label = "Demo inventory match: Available"
        elif inv and inv.available_stock == 0:
            # Exists in inventory ledger but 0 units left
            available = 0
            total = inv.total_stock
            reserved = inv.reserved_stock
            unit = inv.unit
            is_avail = False
            status_label = "Not available in demo inventory"
            proto_label = "Demo inventory match: Not available"
        else:
            # Real pharmacy discovered near user without demo inventory record
            available = 0
            total = 0
            reserved = 0
            unit = target_med.default_unit if target_med else "Strips"
            is_avail = False
            status_label = "Availability requires confirmation"
            proto_label = "Not in demo inventory - confirmation required"

        results.append(PharmacySearchResult(
            pharmacy=pharm_resp,
            matched_medicine=MedicineResponse.model_validate(target_med) if target_med else None,
            total_stock=total,
            reserved_stock=reserved,
            available_stock=available,
            unit=unit,
            is_available=is_avail,
            status_label=status_label,
            prototype_data_label=proto_label,
            road_distance_km=route_data["road_distance_km"],
            travel_time_mins=route_data["travel_time_mins"],
            route_geometry=route_data["route_geometry"]
        ))

    # Sort results by approximate proximity (Haversine linear distance)
    results.sort(key=lambda x: x.pharmacy.distance_km or 999.0)
    return results

@router.get("/pharmacy/{pharmacy_id}", response_model=List[InventoryResponse])
def get_pharmacy_inventory(
    pharmacy_id: int,
    db: Session = Depends(get_db)
):
    release_expired_reservations(db)
    items = (
        db.query(Inventory)
        .filter(Inventory.pharmacy_id == pharmacy_id)
        .all()
    )
    results = []
    for item in items:
        results.append(InventoryResponse(
            id=item.id,
            pharmacy_id=item.pharmacy_id,
            medicine_id=item.medicine_id,
            medicine=MedicineResponse.model_validate(item.medicine),
            total_stock=item.total_stock,
            reserved_stock=item.reserved_stock,
            available_stock=max(0, (item.total_stock or 0) - (item.reserved_stock or 0)),
            unit=item.unit,
            batch_number=item.batch_number,
            expiry_date=item.expiry_date,
            updated_at=item.updated_at
        ))
    return results

@router.post("", response_model=InventoryResponse)
def add_inventory_item(
    data: InventoryCreate,
    current_user: User = Depends(require_role(["pharmacy", "admin"])),
    db: Session = Depends(get_db)
):
    pharmacy = current_user.pharmacy
    if not pharmacy and current_user.role != "admin":
        raise HTTPException(status_code=400, detail="User has no linked pharmacy.")

    pharm_id = pharmacy.id if pharmacy else 1

    existing = (
        db.query(Inventory)
        .filter(
            Inventory.pharmacy_id == pharm_id,
            Inventory.medicine_id == data.medicine_id
        )
        .first()
    )
    if existing:
        existing.total_stock += data.total_stock
        existing.unit = data.unit
        if data.batch_number:
            existing.batch_number = data.batch_number
        if data.expiry_date:
            existing.expiry_date = data.expiry_date
        db.commit()
        db.refresh(existing)
        item = existing
    else:
        item = Inventory(
            pharmacy_id=pharm_id,
            medicine_id=data.medicine_id,
            total_stock=data.total_stock,
            reserved_stock=0,
            unit=data.unit,
            batch_number=data.batch_number or "BAT-DEMO-01",
            expiry_date=data.expiry_date
        )
        db.add(item)
        db.commit()
        db.refresh(item)

    return InventoryResponse(
        id=item.id,
        pharmacy_id=item.pharmacy_id,
        medicine_id=item.medicine_id,
        medicine=MedicineResponse.model_validate(item.medicine),
        total_stock=item.total_stock,
        reserved_stock=item.reserved_stock,
        available_stock=max(0, (item.total_stock or 0) - (item.reserved_stock or 0)),
        unit=item.unit,
        batch_number=item.batch_number,
        expiry_date=item.expiry_date,
        updated_at=item.updated_at
    )

@router.put("/{id}", response_model=InventoryResponse)
def update_inventory_item(
    id: int,
    data: InventoryUpdate,
    current_user: User = Depends(require_role(["pharmacy", "admin"])),
    db: Session = Depends(get_db)
):
    item = db.query(Inventory).filter(Inventory.id == id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Inventory item not found.")

    if current_user.role != "admin" and (not current_user.pharmacy or item.pharmacy_id != current_user.pharmacy.id):
        raise HTTPException(status_code=403, detail="Not authorized to modify this pharmacy's inventory.")

    if data.total_stock is not None:
        item.total_stock = data.total_stock
    if data.reserved_stock is not None:
        item.reserved_stock = data.reserved_stock
    if data.unit is not None:
        item.unit = data.unit
    if data.batch_number is not None:
        item.batch_number = data.batch_number
    if data.expiry_date is not None:
        item.expiry_date = data.expiry_date

    item.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(item)

    return InventoryResponse(
        id=item.id,
        pharmacy_id=item.pharmacy_id,
        medicine_id=item.medicine_id,
        medicine=MedicineResponse.model_validate(item.medicine),
        total_stock=item.total_stock,
        reserved_stock=item.reserved_stock,
        available_stock=max(0, (item.total_stock or 0) - (item.reserved_stock or 0)),
        unit=item.unit,
        batch_number=item.batch_number,
        expiry_date=item.expiry_date,
        updated_at=item.updated_at
    )

@router.post("/record-sale")
def record_sale(
    sale_in: SaleCreate,
    current_user: User = Depends(require_role(["pharmacy", "admin"])),
    db: Session = Depends(get_db)
):
    pharm_id = current_user.pharmacy.id if current_user.pharmacy else 1

    inv = (
        db.query(Inventory)
        .filter(
            Inventory.pharmacy_id == pharm_id,
            Inventory.medicine_id == sale_in.medicine_id
        )
        .first()
    )
    if not inv:
        raise HTTPException(status_code=404, detail="Medicine not found in inventory.")

    available = (inv.total_stock or 0) - (inv.reserved_stock or 0)
    if available < sale_in.quantity:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot sell {sale_in.quantity} units. Only {available} available."
        )

    # Decrement total stock
    inv.total_stock = max(0, inv.total_stock - sale_in.quantity)

    # Create sale record
    sale = Sale(
        pharmacy_id=pharm_id,
        medicine_id=sale_in.medicine_id,
        quantity=sale_in.quantity,
        unit=sale_in.unit or inv.unit,
        sale_date=sale_in.sale_date or datetime.now(timezone.utc)
    )
    db.add(sale)
    db.commit()

    return {
        "message": f"Sale of {sale_in.quantity} {sale.unit} recorded successfully.",
        "new_total_stock": inv.total_stock,
        "new_available_stock": inv.available_stock
    }
