import unittest
from app.database import SessionLocal
from app.models import User, Pharmacy, Medicine, Inventory
from app.services.routing import haversine_distance, get_osrm_route
from app.services.demand_service import calculate_moving_average_demand, calculate_reorder_point
from app.services.stock_service import reserve_stock, release_expired_reservations

class TestAyuvaBackend(unittest.TestCase):
    def setUp(self):
        self.db = SessionLocal()

    def tearDown(self):
        self.db.close()

    def test_haversine_and_osrm(self):
        # Patient at Indiranagar 100ft (12.9680, 77.6400)
        # Apollo at (12.9719, 77.6412)
        hav = haversine_distance(12.9680, 77.6400, 12.9719, 77.6412)
        self.assertTrue(0.3 <= hav <= 1.5, f"Expected close distance, got {hav}")

        route = get_osrm_route(12.9680, 77.6400, 12.9719, 77.6412)
        self.assertIn("road_distance_km", route)
        self.assertIn("travel_time_mins", route)
        self.assertIn("route_geometry", route)
        self.assertTrue(len(route["route_geometry"]) >= 2)
        print(f"OSRM Route: road={route['road_distance_km']}km, time={route['travel_time_mins']}mins")

    def test_compound_medicine_inventory(self):
        # Verify Paracetamol 500mg Tablet exists and is distinct from 650mg
        p500 = self.db.query(Medicine).filter(
            Medicine.name == "Paracetamol",
            Medicine.strength == "500mg",
            Medicine.form == "Tablet"
        ).first()
        p650 = self.db.query(Medicine).filter(
            Medicine.name == "Paracetamol",
            Medicine.strength == "650mg",
            Medicine.form == "Tablet"
        ).first()
        self.assertIsNotNone(p500)
        self.assertIsNotNone(p650)
        self.assertNotEqual(p500.id, p650.id)

    def test_demand_forecasting(self):
        pharm = self.db.query(Pharmacy).first()
        p500 = self.db.query(Medicine).filter(Medicine.name == "Paracetamol", Medicine.strength == "500mg").first()
        res = calculate_moving_average_demand(self.db, pharm.id, p500.id, 30)
        self.assertGreater(res["predicted_daily_demand"], 10.0)
        self.assertEqual(res["model_name"], "Moving Average (Demand Forecasting)")
        print(f"Demand Forecasting: {res['predicted_daily_demand']} units/day")

        rop = calculate_reorder_point(self.db, pharm.id, p500.id, supplier_lead_time_days=3, safety_stock=20)
        self.assertGreater(rop["reorder_point"], 50.0)
        print(f"ROP: {rop['reorder_point']}, Available: {rop['available_stock']}")

if __name__ == "__main__":
    unittest.main()
