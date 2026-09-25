import math
import logging
from typing import Dict, Any, List, Optional
import requests

logger = logging.getLogger("ayuva.routing")

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great circle distance between two points
    on the earth (specified in decimal degrees) in kilometers.
    """
    R = 6371.0 # Earth radius in kilometers

    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (math.sin(delta_phi / 2.0) ** 2 +
         math.cos(phi1) * math.cos(phi2) * (math.sin(delta_lambda / 2.0) ** 2))
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))

    return round(R * c, 2)

def get_osrm_route(
    start_lat: float,
    start_lon: float,
    end_lat: float,
    end_lon: float,
    base_url: str = "https://router.project-osrm.org"
) -> Dict[str, Any]:
    """
    Fetch actual road route, road distance, and travel time from OSRM.
    Coordinates order in OSRM URL: {lon},{lat};{lon},{lat}
    """
    hav_dist = haversine_distance(start_lat, start_lon, end_lat, end_lon)

    # If coordinates are virtually identical (< 10 meters)
    if hav_dist < 0.01:
        return {
            "road_distance_km": 0.0,
            "travel_time_mins": 0.5,
            "route_geometry": [[start_lon, start_lat], [end_lon, end_lat]],
            "is_simulated": False
        }

    url = f"{base_url}/route/v1/driving/{start_lon},{start_lat};{end_lon},{end_lat}?overview=full&geometries=geojson"
    try:
        response = requests.get(url, timeout=3.5)
        if response.status_code == 200:
            data = response.json()
            if data.get("code") == "Ok" and data.get("routes"):
                best_route = data["routes"][0]
                distance_meters = best_route.get("distance", hav_dist * 1300)
                duration_seconds = best_route.get("duration", (distance_meters / 1000) * 150)
                geometry = best_route.get("geometry", {}).get("coordinates", [])

                return {
                    "road_distance_km": round(distance_meters / 1000.0, 2),
                    "travel_time_mins": round(duration_seconds / 60.0, 1),
                    "route_geometry": geometry,
                    "is_simulated": False
                }
    except Exception as e:
        logger.warning(f"OSRM service call failed ({e}). Falling back to calibrated road estimate.")

    # Graceful fallback: Realistic urban road factor (1.3x haversine) and urban city speed (22 km/h)
    road_km = round(hav_dist * 1.32, 2)
    time_mins = round((road_km / 22.0) * 60.0, 1)

    # Generate a realistic intermediate midpoint curve for visual path
    mid_lat = (start_lat + end_lat) / 2.0 + (end_lon - start_lon) * 0.08
    mid_lon = (start_lon + end_lon) / 2.0 - (end_lat - start_lat) * 0.08

    return {
        "road_distance_km": road_km,
        "travel_time_mins": max(1.0, time_mins),
        "route_geometry": [
            [start_lon, start_lat],
            [mid_lon, mid_lat],
            [end_lon, end_lat]
        ],
        "is_simulated": True
    }
