import requests
import json

BASE_URL = "http://127.0.0.1:8000"

def run_e2e_test():
    print("=== STARTING AYUVA END-TO-END DEMO FLOW TEST ===")

    # 1. Health check
    r = requests.get(f"{BASE_URL}/")
    assert r.status_code == 200
    print("[PASS] [1/9] Root health check OK:", r.json()["tagline"])

    # 2. Patient Login
    r = requests.post(f"{BASE_URL}/auth/login", json={"email": "patient@ayuva.demo", "password": "password123"})
    assert r.status_code == 200, f"Login failed: {r.text}"
    patient_token = r.json()["access_token"]
    patient_headers = {"Authorization": f"Bearer {patient_token}"}
    print("[PASS] [2/9] Patient logged in successfully as:", r.json()["user"]["name"])

    # 3. Patient Dashboard (Refill Alert check)
    r = requests.get(f"{BASE_URL}/patients/dashboard", headers=patient_headers)
    assert r.status_code == 200
    dash_data = r.json()
    assert len(dash_data["refill_alerts"]) > 0
    refill_item = dash_data["refill_alerts"][0]
    print(f"[PASS] [3/9] Patient dashboard active. Detected refill alert: {refill_item['medicine_name']} ({refill_item['days_remaining']} days left)")

    # 4. Search Medicine in Demo Cluster with OSRM routing
    search_params = {
        "query": refill_item["medicine_name"],
        "strength": refill_item["strength"],
        "form": refill_item["form"],
        "user_lat": 12.9680,
        "user_lon": 77.6400
    }
    r = requests.get(f"{BASE_URL}/inventory/search", params=search_params)
    assert r.status_code == 200
    results = r.json()
    assert len(results) > 0
    best_pharmacy_match = results[0]
    pharm_id = best_pharmacy_match["pharmacy"]["id"]
    print(f"[PASS] [4/9] Medicine search successful. Matched {len(results)} pharmacies. Best: {best_pharmacy_match['pharmacy']['name']} ({best_pharmacy_match['road_distance_km']} km road, {best_pharmacy_match['travel_time_mins']} mins travel)")

    # 5. Patient sends Availability Request
    req_payload = {
        "pharmacy_id": pharm_id,
        "items": [
            {
                "medicine_id": best_pharmacy_match["matched_medicine"]["id"],
                "required_quantity": 2,
                "unit": best_pharmacy_match["unit"]
            }
        ],
        "note": "Ayuva verification test request"
    }
    r = requests.post(f"{BASE_URL}/availability-requests", json=req_payload, headers=patient_headers)
    assert r.status_code == 200
    request_id = r.json()["id"]
    print(f"[PASS] [5/9] Availability Request sent (ID={request_id}, Status={r.json()['status']})")

    # 6. Pharmacy 1 Login & Confirmation
    r = requests.post(f"{BASE_URL}/auth/login", json={"email": "pharmacy1@ayuva.demo", "password": "password123"})
    assert r.status_code == 200
    pharm_token = r.json()["access_token"]
    pharm_headers = {"Authorization": f"Bearer {pharm_token}"}
    print("[PASS] [6/9] Pharmacy logged in successfully as:", r.json()["user"]["name"])

    r = requests.put(f"{BASE_URL}/availability-requests/{request_id}/confirm", headers=pharm_headers)
    assert r.status_code == 200
    assert r.json()["status"] == "CONFIRMED"
    print(f"[PASS] [7/9] Pharmacy confirmed request: Status={r.json()['status']}")

    # 7. Patient Reserves for 15 Minutes
    r = requests.post(f"{BASE_URL}/reservations?request_id={request_id}", headers=patient_headers)
    assert r.status_code == 200, f"Reservation failed: {r.status_code} {r.text}"
    res_data = r.json()
    assert res_data["status"] == "ACTIVE"
    print(f"[PASS] [8/9] 15-Minute Temporary Reservation Created! Held {res_data['quantity_reserved']} {res_data['unit']}. Seconds remaining: {res_data['seconds_remaining']}s")

    # 8. Demand Forecasting & Moving Average check
    med_id = best_pharmacy_match["matched_medicine"]["id"]
    r = requests.get(f"{BASE_URL}/analytics/demand/{pharm_id}/{med_id}?days=30")
    assert r.status_code == 200
    demand_data = r.json()
    print(f"[PASS] [9/9] Demand Forecasting verified: Model='{demand_data['model_name']}', Predicted Daily Demand={demand_data['predicted_daily_demand']} units/day")

    print("\nALL 9 END-TO-END FLOWS AND SPECIFICATIONS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    run_e2e_test()
