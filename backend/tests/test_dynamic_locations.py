import os
import sys

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_dynamic_locations():
    print("=== TESTING DYNAMIC LOCATION-BASED PHARMACY RECOMMENDATIONS ===")

    # Test Location A: New Delhi (28.6139, 77.2090)
    print("\n[Test Location A: New Delhi (28.6139, 77.2090)]")
    r_delhi = client.get("/pharmacies/nearby?latitude=28.6139&longitude=77.2090&radius=10.0")
    assert r_delhi.status_code == 200, f"Delhi query failed: {r_delhi.text}"
    delhi_pharms = r_delhi.json()
    assert len(delhi_pharms) > 0, "No pharmacies returned for Delhi"
    print(f"-> Returned {len(delhi_pharms)} real pharmacies near Delhi:")
    for p in delhi_pharms[:3]:
        print(f"   * {p['name']} ({p['distance_km']} km away, {p['road_distance_km']} km road) - {p['address'][:50]}")
    # Verify coordinates are around Delhi (latitude ~28.6)
    assert 28.0 <= delhi_pharms[0]['latitude'] <= 29.0, f"Expected Delhi coords, got {delhi_pharms[0]['latitude']}"

    # Test Location B: Mumbai (19.0760, 72.8777)
    print("\n[Test Location B: Mumbai (19.0760, 72.8777)]")
    r_mumbai = client.get("/pharmacies/nearby?latitude=19.0760&longitude=72.8777&radius=10.0")
    assert r_mumbai.status_code == 200, f"Mumbai query failed: {r_mumbai.text}"
    mumbai_pharms = r_mumbai.json()
    assert len(mumbai_pharms) > 0, "No pharmacies returned for Mumbai"
    print(f"-> Returned {len(mumbai_pharms)} real pharmacies near Mumbai:")
    for p in mumbai_pharms[:3]:
        print(f"   * {p['name']} ({p['distance_km']} km away, {p['road_distance_km']} km road) - {p['address'][:50]}")
    assert 18.5 <= mumbai_pharms[0]['latitude'] <= 19.5, f"Expected Mumbai coords, got {mumbai_pharms[0]['latitude']}"

    # Test Location C: Chennai (13.0827, 80.2707)
    print("\n[Test Location C: Chennai (13.0827, 80.2707)]")
    r_chennai = client.get("/pharmacies/nearby?latitude=13.0827&longitude=80.2707&radius=10.0")
    assert r_chennai.status_code == 200, f"Chennai query failed: {r_chennai.text}"
    chennai_pharms = r_chennai.json()
    assert len(chennai_pharms) > 0, "No pharmacies returned for Chennai"
    print(f"-> Returned {len(chennai_pharms)} real pharmacies near Chennai:")
    for p in chennai_pharms[:3]:
        print(f"   * {p['name']} ({p['distance_km']} km away, {p['road_distance_km']} km road) - {p['address'][:50]}")
    assert 12.5 <= chennai_pharms[0]['latitude'] <= 13.5, f"Expected Chennai coords, got {chennai_pharms[0]['latitude']}"

    # Verify that changing coordinates actually changes the recommended pharmacies
    assert delhi_pharms[0]['name'] != mumbai_pharms[0]['name'] or (delhi_pharms[0]['latitude'] != mumbai_pharms[0]['latitude'])
    assert mumbai_pharms[0]['latitude'] != chennai_pharms[0]['latitude']

    # Test Reverse Geocoding Endpoint
    print("\n[Testing Reverse Geocoding Endpoint]")
    r_rev = client.get("/pharmacies/reverse-geocode?latitude=28.6139&longitude=77.2090")
    assert r_rev.status_code == 200
    rev_data = r_rev.json()
    print(f"-> Reverse geocoded (28.6139, 77.2090) to: '{rev_data['display_name']}'")
    assert "Delhi" in rev_data["display_name"] or "Location" in rev_data["display_name"]

    # Test Geocode endpoint (Manual location search)
    print("\n[Testing Forward Geocode Endpoint for Manual Location Search]")
    r_geo = client.get("/pharmacies/geocode?query=Connaught Place, New Delhi")
    assert r_geo.status_code == 200
    geo_data = r_geo.json()
    print(f"-> Geocoded 'Connaught Place, New Delhi' to: {geo_data['latitude']}, {geo_data['longitude']} ({geo_data['display_name'][:50]})")
    assert 28.0 <= geo_data['latitude'] <= 29.0

    # Test Dynamic Inventory Search around Delhi coordinates
    print("\n[Testing Medicine Inventory Search with Delhi Coordinates]")
    r_inv_delhi = client.get(
        "/inventory/search?query=Paracetamol&strength=500mg&form=Tablet&user_lat=28.6139&user_lon=77.2090"
    )
    assert r_inv_delhi.status_code == 200
    delhi_inv = r_inv_delhi.json()
    assert len(delhi_inv) > 0, "No inventory results found for Delhi"
    print(f"-> Found {len(delhi_inv)} pharmacies near Delhi for Paracetamol:")
    for idx, item in enumerate(delhi_inv[:3]):
        pharm = item['pharmacy']
        print(f"   {idx+1}. {pharm['name']} - {pharm['distance_km']} km away - Stock: {item['available_stock']} - Status: '{item['status_label']}' ({item['prototype_data_label']})")
    
    # Verify first pharmacy is around Delhi coordinates
    assert 28.0 <= delhi_inv[0]['pharmacy']['latitude'] <= 29.0, f"Expected Delhi coords in inventory search, got {delhi_inv[0]['pharmacy']['latitude']}"

    # Test Dynamic Inventory Search around Mumbai coordinates
    print("\n[Testing Medicine Inventory Search with Mumbai Coordinates]")
    r_inv_mumbai = client.get(
        "/inventory/search?query=Paracetamol&strength=500mg&form=Tablet&user_lat=19.0760&user_lon=72.8777"
    )
    assert r_inv_mumbai.status_code == 200
    mumbai_inv = r_inv_mumbai.json()
    assert len(mumbai_inv) > 0, "No inventory results found for Mumbai"
    print(f"-> Found {len(mumbai_inv)} pharmacies near Mumbai for Paracetamol:")
    for idx, item in enumerate(mumbai_inv[:3]):
        pharm = item['pharmacy']
        print(f"   {idx+1}. {pharm['name']} - {pharm['distance_km']} km away - Stock: {item['available_stock']} - Status: '{item['status_label']}' ({item['prototype_data_label']})")
    assert 18.5 <= mumbai_inv[0]['pharmacy']['latitude'] <= 19.5, f"Expected Mumbai coords in inventory search, got {mumbai_inv[0]['pharmacy']['latitude']}"

    print("\n[PASS] DYNAMIC LOCATION RECOMMENDATION TEST SUITE COMPLETED & FULLY VERIFIED!")

if __name__ == "__main__":
    test_dynamic_locations()
