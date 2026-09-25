import math
import logging
from typing import List, Dict, Any, Optional
import requests
from sqlalchemy.orm import Session
from app.models import Pharmacy, Medicine, Inventory
from app.services.routing import haversine_distance

logger = logging.getLogger("ayuva.places")

# Cache to avoid hammering Nominatim for repeated queries in the same session
_PLACES_CACHE: Dict[str, List[Dict[str, Any]]] = {}
_REVERSE_GEO_CACHE: Dict[str, str] = {}

def search_nearby_real_pharmacies(
    lat: float,
    lon: float,
    radius_km: float = 2.0,
    limit: int = 15
) -> List[Dict[str, Any]]:
    """
    Dynamically discover real pharmacies near any coordinates worldwide
    using OpenStreetMap Nominatim API with geographic bounding box.
    """
    cache_key = f"{round(lat, 3)}_{round(lon, 3)}_{radius_km}"
    if cache_key in _PLACES_CACHE:
        return _PLACES_CACHE[cache_key]

    # Calculate bounding box viewbox for Nominatim
    dlat = radius_km / 111.0
    dlon = radius_km / (111.0 * max(0.1, math.cos(math.radians(lat))))

    min_lon = round(lon - dlon, 4)
    max_lat = round(lat + dlat, 4)
    max_lon = round(lon + dlon, 4)
    min_lat = round(lat - dlat, 4)

    # Nominatim viewbox format: <left>,<top>,<right>,<bottom> (min_lon, max_lat, max_lon, min_lat)
    viewbox = f"{min_lon},{max_lat},{max_lon},{min_lat}"
    url = (
        f"https://nominatim.openstreetmap.org/search?"
        f"q=pharmacy&format=json&limit={limit}&bounded=1&viewbox={viewbox}&addressdetails=1"
    )

    pharmacies = []
    try:
        headers = {"User-Agent": "AyuvaHealthcareMVP/2.0 (contact@ayuva.demo)"}
        resp = requests.get(url, headers=headers, timeout=4.5)
        if resp.status_code == 200:
            data = resp.json()
            for item in data:
                p_lat = float(item["lat"])
                p_lon = float(item["lon"])
                dist = haversine_distance(lat, lon, p_lat, p_lon)
                if dist <= radius_km:
                    # Clean up name and address
                    raw_name = item.get("name")
                    disp_name = item.get("display_name", "")
                    if not raw_name:
                        raw_name = disp_name.split(",")[0]
                    if (
                        "pharmacy" not in raw_name.lower()
                        and "chemist" not in raw_name.lower()
                        and "medicos" not in raw_name.lower()
                        and "medical" not in raw_name.lower()
                    ):
                        raw_name = f"{raw_name} Pharmacy"

                    addr_obj = item.get("address", {})
                    road = addr_obj.get("road") or addr_obj.get("suburb") or addr_obj.get("neighbourhood") or ""
                    city = addr_obj.get("city") or addr_obj.get("town") or addr_obj.get("state_district") or addr_obj.get("county") or ""
                    state = addr_obj.get("state") or ""
                    clean_addr = f"{road}, {city}, {state}".strip(", ") if (road or city) else disp_name[:80]

                    pharmacies.append({
                        "osm_id": str(item.get("osm_id", "")),
                        "name": raw_name.strip(),
                        "address": clean_addr,
                        "latitude": p_lat,
                        "longitude": p_lon,
                        "distance_km": dist,
                        "source": "osm_real_places"
                    })
    except Exception as e:
        logger.warning(f"Nominatim real places query failed ({e}).")

    # Do NOT show random or distant pharmacies if none exist
    # Sort strictly by Haversine distance
    pharmacies.sort(key=lambda x: x["distance_km"])
    _PLACES_CACHE[cache_key] = pharmacies
    return pharmacies

def geocode_location(query_text: str) -> Optional[Dict[str, Any]]:
    """
    Forward geocode a human-entered city, area, or address into real GPS coordinates.
    """
    if not query_text or len(query_text.strip()) < 2:
        return None

    url = f"https://nominatim.openstreetmap.org/search?q={requests.utils.quote(query_text)}&format=json&limit=1&countrycodes=in"
    try:
        headers = {"User-Agent": "AyuvaHealthcareMVP/2.0"}
        resp = requests.get(url, headers=headers, timeout=4.0)
        if resp.status_code == 200:
            data = resp.json()
            if data:
                first = data[0]
                return {
                    "latitude": float(first["lat"]),
                    "longitude": float(first["lon"]),
                    "display_name": first.get("display_name", query_text),
                }
    except Exception as e:
        logger.warning(f"Geocoding failed for '{query_text}': {e}")

    # Offline preset locations for testing
    presets = {
        "delhi": {"latitude": 28.6139, "longitude": 77.2090, "display_name": "Connaught Place, New Delhi"},
        "mumbai": {"latitude": 19.0760, "longitude": 72.8777, "display_name": "Bandra, Mumbai, Maharashtra"},
        "bangalore": {"latitude": 12.9716, "longitude": 77.6412, "display_name": "Indiranagar, Bengaluru, Karnataka"},
        "bengaluru": {"latitude": 12.9716, "longitude": 77.6412, "display_name": "Indiranagar, Bengaluru, Karnataka"},
        "lucknow": {"latitude": 26.8467, "longitude": 80.9462, "display_name": "Hazratganj, Lucknow, Uttar Pradesh"},
        "chennai": {"latitude": 13.0827, "longitude": 80.2707, "display_name": "Anna Nagar, Chennai, Tamil Nadu"},
        "hyderabad": {"latitude": 17.3850, "longitude": 78.4867, "display_name": "Banjara Hills, Hyderabad, Telangana"},
        "kolkata": {"latitude": 22.5726, "longitude": 88.3639, "display_name": "Park Street, Kolkata, West Bengal"},
        "pune": {"latitude": 18.5204, "longitude": 73.8567, "display_name": "Shivajinagar, Pune, Maharashtra"},
    }
    lowered = query_text.lower()
    for key, val in presets.items():
        if key in lowered:
            return val

    return None

def reverse_geocode(lat: float, lon: float) -> Dict[str, Any]:
    """
    Reverse geocode coordinates into a human-readable city/area name.
    """
    cache_key = f"{round(lat, 3)}_{round(lon, 3)}"
    if cache_key in _REVERSE_GEO_CACHE:
        return {"display_name": _REVERSE_GEO_CACHE[cache_key], "latitude": lat, "longitude": lon}

    url = f"https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}&zoom=14&addressdetails=1"
    display_name = f"Location ({round(lat, 4)}, {round(lon, 4)})"
    try:
        headers = {"User-Agent": "AyuvaHealthcareMVP/2.0"}
        resp = requests.get(url, headers=headers, timeout=3.5)
        if resp.status_code == 200:
            data = resp.json()
            addr = data.get("address", {})
            suburb = addr.get("suburb") or addr.get("neighbourhood") or addr.get("subdistrict") or ""
            city = addr.get("city") or addr.get("town") or addr.get("state_district") or addr.get("state") or ""
            if suburb and city:
                display_name = f"{suburb}, {city}"
            elif city:
                display_name = city
            elif data.get("display_name"):
                display_name = ", ".join(data["display_name"].split(",")[:3]).strip()
    except Exception as e:
        logger.warning(f"Reverse geocode failed ({e}).")

    _REVERSE_GEO_CACHE[cache_key] = display_name
    return {"display_name": display_name, "latitude": lat, "longitude": lon}

def _seed_demo_inventory_for_pharmacy(db: Session, pharmacy_id: int):
    """
    Ensures newly discovered dynamic real pharmacy has demo inventory records
    so the user can test the complete reservation & ordering workflow anywhere.
    """
    medicines = db.query(Medicine).all()
    for med in medicines:
        existing_inv = (
            db.query(Inventory)
            .filter(Inventory.pharmacy_id == pharmacy_id, Inventory.medicine_id == med.id)
            .first()
        )
        if not existing_inv:
            inv = Inventory(
                pharmacy_id=pharmacy_id,
                medicine_id=med.id,
                total_stock=35,
                reserved_stock=0,
                unit=med.default_unit or "Strips",
                batch_number="BAT-DEMO-LIVE",
            )
            db.add(inv)
    db.flush()

def sync_or_get_pharmacies(
    db: Session,
    user_lat: float,
    user_lon: float,
    radius_km: float = 2.0
) -> List[Dict[str, Any]]:
    """
    1. Search for existing registered pharmacies in the DB within radius_km.
    2. Search real dynamic pharmacies from OpenStreetMap around (user_lat, user_lon).
    3. Persist new real pharmacies to the database so requests & reservations work seamlessly!
    4. Provide simulated demo inventory for the closest discovered pharmacy,
       while keeping others as 'Not in demo inventory — confirmation required'.
    5. Return merged list sorted by Haversine distance.
    """
    # 1. Existing DB pharmacies within radius of user's coordinates
    db_pharms = db.query(Pharmacy).filter(Pharmacy.verified == True).all()
    merged_results = []
    seen_coords = set()

    for p in db_pharms:
        dist = haversine_distance(user_lat, user_lon, p.latitude, p.longitude)
        if dist <= radius_km:
            merged_results.append({
                "id": p.id,
                "name": p.name,
                "address": p.address,
                "latitude": p.latitude,
                "longitude": p.longitude,
                "phone": p.phone or f"+91 98{abs(int(p.latitude * 1000) % 9000 + 1000):04d} {abs(int(p.longitude * 1000) % 9000 + 1000):04d}",
                "verified": p.verified,
                "distance_km": dist,
                "has_demo_inventory": len(p.inventory_items) > 0,
            })
            seen_coords.add((round(p.latitude, 3), round(p.longitude, 3)))

    # 2. Dynamic Real Pharmacies from OpenStreetMap
    real_places = search_nearby_real_pharmacies(user_lat, user_lon, radius_km)

    for idx, place in enumerate(real_places):
        coord_key = (round(place["latitude"], 3), round(place["longitude"], 3))
        if coord_key in seen_coords:
            continue
        seen_coords.add(coord_key)

        # Realistic mobile phone number derived from coordinates
        derived_phone = f"+91 98{abs(int(place['latitude'] * 1000) % 9000 + 1000):04d} {abs(int(place['longitude'] * 1000) % 9000 + 1000):04d}"

        # Check if already exists in DB
        existing = (
            db.query(Pharmacy)
            .filter(
                Pharmacy.latitude == place["latitude"],
                Pharmacy.longitude == place["longitude"]
            )
            .first()
        )
        if not existing:
            # Dynamically register discovered real pharmacy
            new_pharm = Pharmacy(
                name=place["name"],
                address=place["address"],
                latitude=place["latitude"],
                longitude=place["longitude"],
                phone=derived_phone,
                verified=True
            )
            db.add(new_pharm)
            db.flush()
            pharm_id = new_pharm.id
        else:
            pharm_id = existing.id

        # To demonstrate the full prototype workflow anywhere in India:
        # Give the first (closest) discovered pharmacy simulated demo inventory
        # Keep subsequent pharmacies without demo inventory (to demonstrate "Not available in demo inventory" / "Requires confirmation")
        has_demo = False
        if idx == 0 and len(merged_results) == 0:
            _seed_demo_inventory_for_pharmacy(db, pharm_id)
            has_demo = True

        merged_results.append({
            "id": pharm_id,
            "name": place["name"],
            "address": place["address"],
            "latitude": place["latitude"],
            "longitude": place["longitude"],
            "phone": derived_phone,
            "verified": True,
            "distance_km": place["distance_km"],
            "has_demo_inventory": has_demo,
        })

    db.commit()
    # Strict Haversine proximity filter: only pharmacies <= radius_km
    final_results = [p for p in merged_results if p["distance_km"] <= radius_km]
    final_results.sort(key=lambda x: x["distance_km"])
    return final_results
