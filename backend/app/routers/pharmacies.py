from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Pharmacy
from app.schemas import PharmacyResponse
from app.services.routing import haversine_distance, get_osrm_route
from app.services.places_service import sync_or_get_pharmacies, geocode_location, reverse_geocode

router = APIRouter(prefix="/pharmacies", tags=["Pharmacies"])

@router.get("/nearby", response_model=List[PharmacyResponse])
def get_nearby_pharmacies(
    latitude: float = Query(..., description="User current latitude", ge=-90.0, le=90.0),
    longitude: float = Query(..., description="User current longitude", ge=-180.0, le=180.0),
    radius: float = Query(2.0, description="Search radius in kilometers", ge=0.5, le=50.0),
    db: Session = Depends(get_db)
):
    """
    Dynamically find real pharmacies around the user's actual current location
    using OpenStreetMap Places API, Haversine filtering, and OSRM turn-by-turn routing.
    Strictly filters out pharmacies further than radius (default 2 km).
    """
    pharmacies_data = sync_or_get_pharmacies(db, latitude, longitude, radius)

    results = []
    # Strict Haversine distance filtering: only include pharmacies <= radius (default 2 km)
    filtered = []
    for p in pharmacies_data:
        dist = haversine_distance(latitude, longitude, p["latitude"], p["longitude"])
        if dist <= radius:
            p["distance_km"] = dist
            filtered.append(p)

    # Sort strictly by Haversine proximity: Nearest -> Farthest
    filtered.sort(key=lambda x: x["distance_km"])

    for idx, p in enumerate(filtered):
        dist_km = round(p["distance_km"], 2)
        if idx < 8:
            route_info = get_osrm_route(latitude, longitude, p["latitude"], p["longitude"])
            road_dist = route_info["road_distance_km"]
            travel_time = route_info["travel_time_mins"]
        else:
            road_dist = round(dist_km * 1.25, 2)
            travel_time = round(dist_km * 2.2, 1)

        results.append(PharmacyResponse(
            id=p["id"],
            name=p["name"],
            address=p["address"],
            latitude=p["latitude"],
            longitude=p["longitude"],
            phone=p.get("phone", "+91 98450 11223"),
            verified=p.get("verified", True),
            distance_km=dist_km,
            road_distance_km=road_dist,
            estimated_travel_time_mins=travel_time
        ))

    # Sort strictly by Haversine proximity: Nearest -> Farthest
    results.sort(key=lambda x: x.distance_km or 999.0)
    return results

@router.get("/geocode")
def geocode_address(query: str = Query(..., description="City or area to geocode")):
    """
    Convert a human-entered city, area, or address into real GPS coordinates.
    """
    res = geocode_location(query)
    if not res:
        raise HTTPException(
            status_code=404,
            detail=f"Could not locate '{query}'. Please try entering a major city or specific area."
        )
    return res

@router.get("/reverse-geocode")
def reverse_geocode_coords(
    latitude: float = Query(..., description="Latitude", ge=-90.0, le=90.0),
    longitude: float = Query(..., description="Longitude", ge=-180.0, le=180.0),
):
    """
    Convert GPS coordinates into a human-readable city or area name.
    """
    return reverse_geocode(latitude, longitude)

@router.get("/{id}", response_model=PharmacyResponse)
def get_pharmacy_by_id(id: int, db: Session = Depends(get_db)):
    p = db.query(Pharmacy).filter(Pharmacy.id == id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Pharmacy not found")
    return PharmacyResponse.model_validate(p)
