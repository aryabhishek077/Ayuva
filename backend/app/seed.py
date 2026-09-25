import os
import random
from datetime import datetime, timezone, timedelta
from app.database import Base, engine, SessionLocal
from app.models import (
    User, PatientProfile, Pharmacy, Medicine, Inventory,
    PatientMedicine, MedicineSchedule, MedicineLog,
    Prescription, PrescriptionItem, Sale
)
from app.auth import hash_password

def seed_database():
    print("Creating tables if they do not exist...")
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # Check if already seeded
        existing_patient = db.query(User).filter(User.email == "patient@ayuva.demo").first()
        if existing_patient:
            print("Database already seeded with demo data.")
            return

        print("Seeding Ayuva demo data...")
        default_pwd = hash_password("password123")

        # 1. Users & Accounts
        patient_user = User(
            name="Rahul Sharma",
            email="patient@ayuva.demo",
            password_hash=default_pwd,
            role="patient"
        )
        pharmacy_user_1 = User(
            name="Jay Bhavani Chemist Manager",
            email="pharmacy1@ayuva.demo",
            password_hash=default_pwd,
            role="pharmacy"
        )
        pharmacy_user_2 = User(
            name="Om Medical Manager",
            email="pharmacy2@ayuva.demo",
            password_hash=default_pwd,
            role="pharmacy"
        )
        admin_user = User(
            name="Ayuva Administrator",
            email="admin@ayuva.demo",
            password_hash=default_pwd,
            role="admin"
        )

        db.add_all([patient_user, pharmacy_user_1, pharmacy_user_2, admin_user])
        db.flush()

        # Patient Profile (Adai / Adaigaon, Panvel, Maharashtra 410206)
        patient_profile = PatientProfile(
            user_id=patient_user.id,
            phone="+91 98200 11223",
            address="Adai Gaon, New Panvel East, Panvel, Maharashtra 410206",
            latitude=18.9892,
            longitude=73.1275
        )
        db.add(patient_profile)
        db.flush()

        # 2. Pharmacies in Adai / Adaigaon, Panvel, Maharashtra 410206 Cluster
        pharmacies_data = [
            {
                "name": "JAY BHAVANI CHEMIST",
                "address": "Adai Gaon, near Adai Road Stop, Panvel, Maharashtra 410206",
                "latitude": 18.9915,
                "longitude": 73.1260,
                "phone": "+91 98201 23456",
                "user_id": pharmacy_user_1.id
            },
            {
                "name": "OM MEDICAL CHEMIST AND DRUGGIST",
                "address": "Adai Road, New Panvel East, Adaigaon, Adai, Panvel, Maharashtra 410206",
                "latitude": 18.9878,
                "longitude": 73.1292,
                "phone": "+91 98202 34567",
                "user_id": pharmacy_user_2.id
            },
            {
                "name": "SWASTIK CHEMIST",
                "address": "Adai Road, near Krishna Temple, Adaigaon, Adai, Panvel, Maharashtra 410206",
                "latitude": 18.9852,
                "longitude": 73.1315,
                "phone": "+91 98203 45678",
                "user_id": None
            },
            {
                "name": "MATOSHREE MEDICAL AND GENERAL STORES",
                "address": "Prayag Galaxy, New Panvel East, Adaigaon, Adai, Panvel, Maharashtra 410206",
                "latitude": 18.9825,
                "longitude": 73.1345,
                "phone": "+91 98204 56789",
                "user_id": None
            }
        ]

        pharmacy_objs = []
        for p in pharmacies_data:
            pharm = Pharmacy(
                name=p["name"],
                address=p["address"],
                latitude=p["latitude"],
                longitude=p["longitude"],
                phone=p["phone"],
                user_id=p["user_id"],
                verified=True
            )
            db.add(pharm)
            pharmacy_objs.append(pharm)
        db.flush()

        # 3. Compound Medicines (Name + Strength + Form + Unit)
        medicines_data = [
            {"name": "Paracetamol", "generic_name": "Acetaminophen", "strength": "500mg", "form": "Tablet", "default_unit": "Strips", "category": "Analgesic / Antipyretic"},
            {"name": "Paracetamol", "generic_name": "Acetaminophen", "strength": "650mg", "form": "Tablet", "default_unit": "Strips", "category": "Analgesic / Antipyretic"},
            {"name": "Paracetamol", "generic_name": "Acetaminophen", "strength": "120mg/5ml", "form": "Syrup", "default_unit": "Bottles", "category": "Pediatric Antipyretic"},
            {"name": "Cetirizine", "generic_name": "Cetirizine Hydrochloride", "strength": "10mg", "form": "Tablet", "default_unit": "Strips", "category": "Antihistamine"},
            {"name": "Vitamin D3", "generic_name": "Cholecalciferol", "strength": "60000 IU", "form": "Capsule", "default_unit": "Strips", "category": "Nutritional Supplement"},
            {"name": "Amoxicillin", "generic_name": "Amoxicillin Trihydrate", "strength": "500mg", "form": "Capsule", "default_unit": "Strips", "category": "Antibiotic"},
            {"name": "Azithromycin", "generic_name": "Azithromycin", "strength": "500mg", "form": "Tablet", "default_unit": "Strips", "category": "Antibiotic"},
            {"name": "Metformin", "generic_name": "Metformin HCl", "strength": "500mg", "form": "Tablet", "default_unit": "Strips", "category": "Antidiabetic"}
        ]

        medicine_objs = []
        for m in medicines_data:
            med = Medicine(
                name=m["name"],
                generic_name=m["generic_name"],
                strength=m["strength"],
                form=m["form"],
                default_unit=m["default_unit"],
                category=m["category"]
            )
            db.add(med)
            medicine_objs.append(med)
        db.flush()

        # Medicine ID shortcut lookup
        med_p500_tab = medicine_objs[0]
        med_p650_tab = medicine_objs[1]
        med_p_syr    = medicine_objs[2]
        med_cetirizine = medicine_objs[3]
        med_vit_d3   = medicine_objs[4]
        med_amox     = medicine_objs[5]
        med_azithro  = medicine_objs[6]
        med_metform  = medicine_objs[7]

        # 4. Demo Inventory with Total Stock & Reserved Stock = 0
        now = datetime.now(timezone.utc)
        exp_next_year = now + timedelta(days=365)
        exp_soon = now + timedelta(days=22) # Expiring soon alert demo

        inventory_matrix = [
            # Pharmacy 1 (JAY BHAVANI CHEMIST - Complete match for sample prescription & high stock)
            {"pharmacy": pharmacy_objs[0], "medicine": med_p500_tab, "total": 60, "reserved": 0, "unit": "Strips", "exp": exp_next_year},
            {"pharmacy": pharmacy_objs[0], "medicine": med_p650_tab, "total": 80, "reserved": 0, "unit": "Strips", "exp": exp_next_year},
            {"pharmacy": pharmacy_objs[0], "medicine": med_cetirizine, "total": 35, "reserved": 0, "unit": "Strips", "exp": exp_next_year},
            {"pharmacy": pharmacy_objs[0], "medicine": med_vit_d3, "total": 24, "reserved": 0, "unit": "Strips", "exp": exp_next_year},
            {"pharmacy": pharmacy_objs[0], "medicine": med_amox, "total": 15, "reserved": 0, "unit": "Strips", "exp": exp_soon},
            {"pharmacy": pharmacy_objs[0], "medicine": med_azithro, "total": 12, "reserved": 0, "unit": "Strips", "exp": exp_next_year},

            # Pharmacy 2 (Om Medical Chemist And Druggist - Paracetamol 500mg low stock & cetirizine)
            {"pharmacy": pharmacy_objs[1], "medicine": med_p500_tab, "total": 8, "reserved": 0, "unit": "Strips", "exp": exp_next_year},
            {"pharmacy": pharmacy_objs[1], "medicine": med_cetirizine, "total": 45, "reserved": 0, "unit": "Strips", "exp": exp_next_year},
            {"pharmacy": pharmacy_objs[1], "medicine": med_azithro, "total": 20, "reserved": 0, "unit": "Strips", "exp": exp_next_year},
            {"pharmacy": pharmacy_objs[1], "medicine": med_amox, "total": 25, "reserved": 0, "unit": "Strips", "exp": exp_next_year},

            # Pharmacy 3 (Swastik Chemist - Paracetamol syrup, D3, Metformin)
            {"pharmacy": pharmacy_objs[2], "medicine": med_p500_tab, "total": 45, "reserved": 0, "unit": "Strips", "exp": exp_next_year},
            {"pharmacy": pharmacy_objs[2], "medicine": med_p_syr, "total": 30, "reserved": 0, "unit": "Bottles", "exp": exp_next_year},
            {"pharmacy": pharmacy_objs[2], "medicine": med_vit_d3, "total": 18, "reserved": 0, "unit": "Strips", "exp": exp_next_year},
            {"pharmacy": pharmacy_objs[2], "medicine": med_metform, "total": 50, "reserved": 0, "unit": "Strips", "exp": exp_next_year},

            # Pharmacy 4 (Matoshree Medical And General Stores - Paracetamol 500mg, 650mg, Vitamin D3)
            {"pharmacy": pharmacy_objs[3], "medicine": med_p500_tab, "total": 35, "reserved": 0, "unit": "Strips", "exp": exp_next_year},
            {"pharmacy": pharmacy_objs[3], "medicine": med_p650_tab, "total": 30, "reserved": 0, "unit": "Strips", "exp": exp_next_year},
            {"pharmacy": pharmacy_objs[3], "medicine": med_cetirizine, "total": 22, "reserved": 0, "unit": "Strips", "exp": exp_next_year},
            {"pharmacy": pharmacy_objs[3], "medicine": med_vit_d3, "total": 14, "reserved": 0, "unit": "Strips", "exp": exp_next_year}
        ]

        for item in inventory_matrix:
            inv = Inventory(
                pharmacy_id=item["pharmacy"].id,
                medicine_id=item["medicine"].id,
                total_stock=item["total"],
                reserved_stock=item["reserved"],
                unit=item["unit"],
                batch_number=f"BAT-{item['pharmacy'].id}{item['medicine'].id}-26",
                expiry_date=item["exp"]
            )
            db.add(inv)
        db.flush()

        # 5. Realistic 30-Day Sales Data for Demand Forecasting & Moving Average (Pharmacy 1, Paracetamol 500mg)
        # Generates a realistic fluctuating daily pattern around ~22-26 units per day
        print("Generating 30 days of historical sales data...")
        random.seed(42)
        base_demand_curve = [
            20, 24, 22, 28, 25, 30, 26,
            19, 21, 25, 27, 24, 29, 31,
            22, 23, 27, 26, 25, 28, 30,
            21, 24, 26, 29, 27, 25, 28, 30, 26
        ]

        for day_offset, daily_units in enumerate(base_demand_curve):
            sale_day = now - timedelta(days=30 - day_offset)
            sale_entry = Sale(
                pharmacy_id=pharmacy_objs[0].id,
                medicine_id=med_p500_tab.id,
                quantity=daily_units,
                unit="Strips",
                sale_date=sale_day
            )
            db.add(sale_entry)

        # Also add historical sales for Cetirizine
        for day_offset in range(30):
            sale_day = now - timedelta(days=30 - day_offset)
            db.add(Sale(
                pharmacy_id=pharmacy_objs[0].id,
                medicine_id=med_cetirizine.id,
                quantity=random.randint(10, 18),
                unit="Strips",
                sale_date=sale_day
            ))
        db.flush()

        # 6. Patient Medicines & Schedules
        # A) Paracetamol 500mg Tablet: Low refill alert! (current_quantity = 6 tablets, 1 tab x 2 times/day = 2 tabs/day => 3.0 days left)
        pm1 = PatientMedicine(
            patient_id=patient_profile.id,
            medicine_id=med_p500_tab.id,
            dosage="1 Tablet",
            dosage_units=1.0,
            frequency=2,
            current_quantity=6, # 3 days remaining! Triggers refill warning
            unit="Tablets",
            notes="Take after breakfast and dinner."
        )
        db.add(pm1)
        db.flush()

        sched1_1 = MedicineSchedule(patient_medicine_id=pm1.id, reminder_time="09:00 AM")
        sched1_2 = MedicineSchedule(patient_medicine_id=pm1.id, reminder_time="09:00 PM")
        db.add_all([sched1_1, sched1_2])

        # B) Cetirizine 10mg Tablet: 1 Tablet once daily (15 days left)
        pm2 = PatientMedicine(
            patient_id=patient_profile.id,
            medicine_id=med_cetirizine.id,
            dosage="1 Tablet",
            dosage_units=1.0,
            frequency=1,
            current_quantity=15,
            unit="Tablets",
            notes="Take at bedtime for seasonal allergies."
        )
        db.add(pm2)
        db.flush()

        sched2_1 = MedicineSchedule(patient_medicine_id=pm2.id, reminder_time="10:00 PM")
        db.add(sched2_1)

        # C) Vitamin D3 60k Capsule: 1 Capsule weekly
        pm3 = PatientMedicine(
            patient_id=patient_profile.id,
            medicine_id=med_vit_d3.id,
            dosage="1 Capsule",
            dosage_units=1.0,
            frequency=1,
            current_quantity=8,
            unit="Capsules",
            notes="Weekly after lunch."
        )
        db.add(pm3)
        db.flush()

        sched3_1 = MedicineSchedule(patient_medicine_id=pm3.id, reminder_time="01:00 PM")
        db.add(sched3_1)

        # Log morning dose as TAKEN for demonstration
        log1 = MedicineLog(
            patient_medicine_id=pm1.id,
            scheduled_time="09:00 AM",
            status="TAKEN",
            logged_at=now - timedelta(hours=3)
        )
        db.add(log1)

        # 7. Demo Prescription: "Monthly Chronic Care Rx"
        prescription = Prescription(
            patient_id=patient_profile.id,
            title="Monthly Chronic Care Rx",
            doctor_name="Dr. Priya Sharma, MD",
            file_url="/demo-prescription-dr-priya.pdf",
            created_at=now - timedelta(days=5)
        )
        db.add(prescription)
        db.flush()

        rx_item_1 = PrescriptionItem(prescription_id=prescription.id, medicine_id=med_p500_tab.id, required_quantity=2, unit="Strips")
        rx_item_2 = PrescriptionItem(prescription_id=prescription.id, medicine_id=med_cetirizine.id, required_quantity=1, unit="Strips")
        rx_item_3 = PrescriptionItem(prescription_id=prescription.id, medicine_id=med_vit_d3.id, required_quantity=1, unit="Strips")
        db.add_all([rx_item_1, rx_item_2, rx_item_3])

        db.commit()
        print("Ayuva demo data successfully seeded!")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
