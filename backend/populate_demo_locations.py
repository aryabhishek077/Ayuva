"""
Populate realistic demo pharmacies and varied medicine inventory for:
- Nerul, Navi Mumbai (19.0330, 73.0169)
- Vashi, Navi Mumbai (19.0771, 72.9986)
- Kharghar, Navi Mumbai (19.0434, 73.0649)
"""
from datetime import datetime, timezone, timedelta
from app.database import SessionLocal
from app.models import Pharmacy, Medicine, Inventory

def populate():
    db = SessionLocal()
    try:
        now = datetime.now(timezone.utc)
        exp_date = now + timedelta(days=365)

        # 1. Ensure medicines exist
        medicines_specs = [
            {"name": "Amoxicillin", "generic_name": "Amoxicillin Trihydrate", "strength": "500mg", "form": "Capsule", "default_unit": "Strips", "category": "Antibiotic"},
            {"name": "Azithromycin", "generic_name": "Azithromycin Dihydrate", "strength": "500mg", "form": "Tablet", "default_unit": "Strips", "category": "Antibiotic"},
            {"name": "Montelukast", "generic_name": "Montelukast Sodium", "strength": "10mg", "form": "Tablet", "default_unit": "Strips", "category": "Respiratory / Antiallergic"},
            {"name": "Cetirizine", "generic_name": "Cetirizine Hydrochloride", "strength": "10mg", "form": "Tablet", "default_unit": "Strips", "category": "Antihistamine"},
            {"name": "Metformin", "generic_name": "Metformin HCl", "strength": "500mg", "form": "Tablet", "default_unit": "Strips", "category": "Antidiabetic"},
            {"name": "Vitamin D3", "generic_name": "Cholecalciferol", "strength": "60000 IU", "form": "Capsule", "default_unit": "Strips", "category": "Nutritional Supplement"},
            {"name": "Paracetamol", "generic_name": "Acetaminophen", "strength": "650mg", "form": "Tablet", "default_unit": "Strips", "category": "Analgesic / Antipyretic"},
        ]

        med_map = {}
        for spec in medicines_specs:
            med = db.query(Medicine).filter(
                Medicine.name == spec["name"],
                Medicine.strength == spec["strength"]
            ).first()
            if not med:
                med = Medicine(**spec)
                db.add(med)
                db.flush()
            med_map[f"{spec['name']}_{spec['strength']}"] = med

        # 2. Define Demo Pharmacies for Nerul, Vashi, and Kharghar
        clusters = [
            # NERUL, NAVI MUMBAI (Center: 19.0330, 73.0169)
            {
                "cluster": "Nerul",
                "pharmacies": [
                    {
                        "name": "Wellness Forever Pharmacy",
                        "address": "Shop 4-6, Ground Floor, Sector 19A, Nerul West, Navi Mumbai 400706",
                        "latitude": 19.0345,
                        "longitude": 73.0182,
                        "phone": "+91 98205 11001",
                        "inventory": [
                            ("Amoxicillin_500mg", 32, 0),    # Available
                            ("Azithromycin_500mg", 0, 0),    # Unavailable / Requires confirmation
                            ("Cetirizine_10mg", 40, 0),       # Available
                            ("Montelukast_10mg", 0, 0),      # Out of stock
                            ("Vitamin D3_60000 IU", 25, 0),
                        ]
                    },
                    {
                        "name": "MedPlus Lenyadri Nerul",
                        "address": "Plot 12, Lenyadri CHS, Sector 19, Nerul East, Navi Mumbai 400706",
                        "latitude": 19.0315,
                        "longitude": 73.0150,
                        "phone": "+91 98205 11002",
                        "inventory": [
                            ("Amoxicillin_500mg", 0, 0),     # Unavailable
                            ("Azithromycin_500mg", 24, 0),   # Available ONLY here
                            ("Cetirizine_10mg", 20, 0),
                            ("Metformin_500mg", 50, 0),
                        ]
                    },
                    {
                        "name": "Zeno Health Pharmacy Nerul",
                        "address": "Shop 2, Near Nerul Railway Station, Sector 20, Nerul, Navi Mumbai 400706",
                        "latitude": 19.0360,
                        "longitude": 73.0195,
                        "phone": "+91 98205 11003",
                        "inventory": [
                            ("Amoxicillin_500mg", 18, 0),    # Available
                            ("Montelukast_10mg", 0, 0),
                            ("Metformin_500mg", 30, 0),
                        ]
                    },
                    {
                        "name": "Raj Medicals",
                        "address": "Shop 7, Shanti Niwas, Sector 18, Nerul, Navi Mumbai 400706",
                        "latitude": 19.0280,
                        "longitude": 73.0125,
                        "phone": "+91 98205 11004",
                        "inventory": [
                            ("Montelukast_10mg", 15, 0),     # Available ONLY here
                            ("Cetirizine_10mg", 0, 0),       # Requires confirmation
                            ("Paracetamol_650mg", 45, 0),
                        ]
                    },
                ]
            },
            # VASHI, NAVI MUMBAI (Center: 19.0771, 72.9986)
            {
                "cluster": "Vashi",
                "pharmacies": [
                    {
                        "name": "Apollo Pharmacy Vashi",
                        "address": "Plot 82, Sector 17, Vashi, Navi Mumbai, Maharashtra 400703",
                        "latitude": 19.0785,
                        "longitude": 72.9998,
                        "phone": "+91 98206 22001",
                        "inventory": [
                            ("Amoxicillin_500mg", 25, 0),    # Available
                            ("Azithromycin_500mg", 0, 0),    # Out of stock
                            ("Montelukast_10mg", 0, 0),
                            ("Cetirizine_10mg", 35, 0),
                        ]
                    },
                    {
                        "name": "Wellness Forever Pharmacy Vashi",
                        "address": "Palm Beach Galleria Mall, Sector 19D, Vashi, Navi Mumbai 400703",
                        "latitude": 19.0755,
                        "longitude": 72.9972,
                        "phone": "+91 98206 22002",
                        "inventory": [
                            ("Azithromycin_500mg", 30, 0),   # Available ONLY here
                            ("Amoxicillin_500mg", 0, 0),     # Requires confirmation
                            ("Vitamin D3_60000 IU", 20, 0),
                        ]
                    },
                    {
                        "name": "MedPlus Sector 10 Vashi",
                        "address": "Shop 3, Real Tech Park, Sector 30A / 10, Vashi, Navi Mumbai 400703",
                        "latitude": 19.0805,
                        "longitude": 73.0015,
                        "phone": "+91 98206 22003",
                        "inventory": [
                            ("Amoxicillin_500mg", 14, 0),    # Available
                            ("Metformin_500mg", 45, 0),
                            ("Cetirizine_10mg", 0, 0),
                        ]
                    },
                    {
                        "name": "Zeno Health Pharmacy Vashi",
                        "address": "Shop 12, Jalaram Market, Sector 19, Vashi, Navi Mumbai 400703",
                        "latitude": 19.0720,
                        "longitude": 72.9940,
                        "phone": "+91 98206 22004",
                        "inventory": [
                            ("Montelukast_10mg", 20, 0),     # Available ONLY here
                            ("Azithromycin_500mg", 0, 0),
                            ("Paracetamol_650mg", 50, 0),
                        ]
                    },
                ]
            },
            # KHARGHAR, NAVI MUMBAI (Center: 19.0434, 73.0649)
            {
                "cluster": "Kharghar",
                "pharmacies": [
                    {
                        "name": "Zeno Health Pharmacy Kharghar",
                        "address": "Shop 5, Bhoomi Heights, Sector 8, Kharghar, Navi Mumbai 410210",
                        "latitude": 19.0448,
                        "longitude": 73.0662,
                        "phone": "+91 98207 33001",
                        "inventory": [
                            ("Amoxicillin_500mg", 28, 0),    # Available
                            ("Azithromycin_500mg", 0, 0),    # Out of stock
                            ("Cetirizine_10mg", 30, 0),
                        ]
                    },
                    {
                        "name": "New Orange Chemist & Druggist",
                        "address": "Shop 1-2, Sai Miracle, Sector 12, Kharghar, Navi Mumbai 410210",
                        "latitude": 19.0418,
                        "longitude": 73.0635,
                        "phone": "+91 98207 33002",
                        "inventory": [
                            ("Azithromycin_500mg", 35, 0),   # Available ONLY here
                            ("Amoxicillin_500mg", 0, 0),     # Unavailable
                            ("Metformin_500mg", 40, 0),
                        ]
                    },
                    {
                        "name": "Global Chemist",
                        "address": "Shop 9, Crystal Plaza, Sector 7, Kharghar, Navi Mumbai 410210",
                        "latitude": 19.0465,
                        "longitude": 73.0680,
                        "phone": "+91 98207 33003",
                        "inventory": [
                            ("Amoxicillin_500mg", 16, 0),    # Available
                            ("Montelukast_10mg", 0, 0),
                            ("Vitamin D3_60000 IU", 18, 0),
                        ]
                    },
                    {
                        "name": "Wellness Forever Pharmacy Kharghar",
                        "address": "Shop 3, Prajapati Cascade, Sector 1, Kharghar, Navi Mumbai 410210",
                        "latitude": 19.0385,
                        "longitude": 73.0610,
                        "phone": "+91 98207 33004",
                        "inventory": [
                            ("Montelukast_10mg", 22, 0),     # Available ONLY here
                            ("Amoxicillin_500mg", 0, 0),     # Requires confirmation
                            ("Cetirizine_10mg", 25, 0),
                        ]
                    },
                ]
            }
        ]

        total_added_pharms = 0
        total_added_inv = 0

        for cluster in clusters:
            for p_info in cluster["pharmacies"]:
                existing = db.query(Pharmacy).filter(
                    Pharmacy.name == p_info["name"],
                    Pharmacy.latitude == p_info["latitude"]
                ).first()
                if not existing:
                    existing = Pharmacy(
                        name=p_info["name"],
                        address=p_info["address"],
                        latitude=p_info["latitude"],
                        longitude=p_info["longitude"],
                        phone=p_info["phone"],
                        verified=True
                    )
                    db.add(existing)
                    db.flush()
                    total_added_pharms += 1

                for med_key, total, reserved in p_info["inventory"]:
                    if med_key in med_map:
                        med_obj = med_map[med_key]
                        inv = db.query(Inventory).filter(
                            Inventory.pharmacy_id == existing.id,
                            Inventory.medicine_id == med_obj.id
                        ).first()
                        if not inv:
                            inv = Inventory(
                                pharmacy_id=existing.id,
                                medicine_id=med_obj.id,
                                total_stock=total,
                                reserved_stock=reserved,
                                unit=med_obj.default_unit or "Strips",
                                batch_number=f"BAT-DEMO-{cluster['cluster'].upper()[:3]}"
                            )
                            db.add(inv)
                            total_added_inv += 1
                        else:
                            inv.total_stock = total
                            inv.reserved_stock = reserved

        db.commit()
        print(f"Successfully configured demo pharmacies: +{total_added_pharms} new, populated +{total_added_inv} inventory items.")
    except Exception as e:
        db.rollback()
        print("Error populating demo pharmacies:", e)
    finally:
        db.close()

if __name__ == "__main__":
    populate()
