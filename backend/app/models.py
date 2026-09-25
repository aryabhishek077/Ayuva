from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, UniqueConstraint
)
from sqlalchemy.orm import relationship
from app.database import Base

def utc_now():
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), default="patient", nullable=False) # patient, pharmacy, admin
    created_at = Column(DateTime, default=utc_now)

    patient_profile = relationship("PatientProfile", back_populates="user", uselist=False)
    pharmacy = relationship("Pharmacy", back_populates="user", uselist=False)
    availability_requests = relationship("AvailabilityRequest", back_populates="patient")

class PatientProfile(Base):
    __tablename__ = "patient_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    phone = Column(String(30), nullable=True)
    address = Column(String(255), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)

    user = relationship("User", back_populates="patient_profile")
    medicines = relationship("PatientMedicine", back_populates="patient", cascade="all, delete-orphan")
    prescriptions = relationship("Prescription", back_populates="patient", cascade="all, delete-orphan")

class Pharmacy(Base):
    __tablename__ = "pharmacies"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, unique=True)
    name = Column(String(200), nullable=False)
    address = Column(String(300), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    phone = Column(String(50), nullable=True)
    verified = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="pharmacy")
    inventory_items = relationship("Inventory", back_populates="pharmacy", cascade="all, delete-orphan")
    requests = relationship("AvailabilityRequest", back_populates="pharmacy")
    sales = relationship("Sale", back_populates="pharmacy", cascade="all, delete-orphan")

class Medicine(Base):
    __tablename__ = "medicines"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False, index=True) # e.g. Paracetamol
    generic_name = Column(String(150), nullable=True)      # e.g. Acetaminophen
    strength = Column(String(50), nullable=False)          # e.g. 500mg
    form = Column(String(50), nullable=False)              # e.g. Tablet, Capsule, Syrup
    default_unit = Column(String(50), default="Strips")    # e.g. Strips, Bottles, Tablets
    category = Column(String(100), nullable=True)          # e.g. Analgesic, Antibiotic

    __table_args__ = (
        UniqueConstraint("name", "strength", "form", name="uq_medicine_name_strength_form"),
    )

    inventory_entries = relationship("Inventory", back_populates="medicine")
    patient_medicines = relationship("PatientMedicine", back_populates="medicine")
    prescription_items = relationship("PrescriptionItem", back_populates="medicine")

class Inventory(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, index=True)
    pharmacy_id = Column(Integer, ForeignKey("pharmacies.id"), nullable=False)
    medicine_id = Column(Integer, ForeignKey("medicines.id"), nullable=False)
    total_stock = Column(Integer, default=0, nullable=False)
    reserved_stock = Column(Integer, default=0, nullable=False)
    unit = Column(String(50), default="Strips", nullable=False)
    batch_number = Column(String(100), nullable=True)
    expiry_date = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    pharmacy = relationship("Pharmacy", back_populates="inventory_items")
    medicine = relationship("Medicine", back_populates="inventory_entries")

    @property
    def available_stock(self) -> int:
        return max(0, (self.total_stock or 0) - (self.reserved_stock or 0))

class PatientMedicine(Base):
    __tablename__ = "patient_medicines"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patient_profiles.id"), nullable=False)
    medicine_id = Column(Integer, ForeignKey("medicines.id"), nullable=False)
    dosage = Column(String(100), nullable=False)       # e.g. "1 Tablet"
    dosage_units = Column(Float, default=1.0)           # Numeric unit per dose, e.g. 1
    frequency = Column(Integer, default=2)              # Times per day, e.g. 2
    current_quantity = Column(Integer, default=30)     # e.g. 10
    unit = Column(String(50), default="Tablets")        # Tablets, Capsules, Strips
    start_date = Column(DateTime, default=utc_now)
    end_date = Column(DateTime, nullable=True)
    notes = Column(Text, nullable=True)

    patient = relationship("PatientProfile", back_populates="medicines")
    medicine = relationship("Medicine", back_populates="patient_medicines")
    schedules = relationship("MedicineSchedule", back_populates="patient_medicine", cascade="all, delete-orphan")
    logs = relationship("MedicineLog", back_populates="patient_medicine", cascade="all, delete-orphan")

    @property
    def daily_consumption(self) -> float:
        return (self.dosage_units or 1.0) * (self.frequency or 1)

    @property
    def days_remaining(self) -> float:
        daily = self.daily_consumption
        if daily <= 0:
            return 999.0
        return round((self.current_quantity or 0) / daily, 1)

class MedicineSchedule(Base):
    __tablename__ = "medicine_schedules"

    id = Column(Integer, primary_key=True, index=True)
    patient_medicine_id = Column(Integer, ForeignKey("patient_medicines.id"), nullable=False)
    reminder_time = Column(String(20), nullable=False) # e.g. "09:00 AM" or "21:00"

    patient_medicine = relationship("PatientMedicine", back_populates="schedules")

class MedicineLog(Base):
    __tablename__ = "medicine_logs"

    id = Column(Integer, primary_key=True, index=True)
    patient_medicine_id = Column(Integer, ForeignKey("patient_medicines.id"), nullable=False)
    scheduled_time = Column(String(50), nullable=False)
    status = Column(String(30), default="PENDING") # TAKEN, MISSED, PENDING
    logged_at = Column(DateTime, default=utc_now)

    patient_medicine = relationship("PatientMedicine", back_populates="logs")

class Prescription(Base):
    __tablename__ = "prescriptions"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patient_profiles.id"), nullable=False)
    title = Column(String(200), nullable=False)
    doctor_name = Column(String(150), nullable=True)
    file_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=utc_now)

    patient = relationship("PatientProfile", back_populates="prescriptions")
    items = relationship("PrescriptionItem", back_populates="prescription", cascade="all, delete-orphan")

class PrescriptionItem(Base):
    __tablename__ = "prescription_items"

    id = Column(Integer, primary_key=True, index=True)
    prescription_id = Column(Integer, ForeignKey("prescriptions.id"), nullable=False)
    medicine_id = Column(Integer, ForeignKey("medicines.id"), nullable=False)
    required_quantity = Column(Integer, default=1, nullable=False)
    unit = Column(String(50), default="Strips", nullable=False)

    prescription = relationship("Prescription", back_populates="items")
    medicine = relationship("Medicine", back_populates="prescription_items")

class AvailabilityRequest(Base):
    __tablename__ = "availability_requests"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    pharmacy_id = Column(Integer, ForeignKey("pharmacies.id"), nullable=False)
    status = Column(String(50), default="PENDING", nullable=False) # PENDING, CONFIRMED, NOT_AVAILABLE, RESERVED, EXPIRED
    note = Column(String(300), nullable=True)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    patient = relationship("User", back_populates="availability_requests")
    pharmacy = relationship("Pharmacy", back_populates="requests")
    items = relationship("AvailabilityRequestItem", back_populates="request", cascade="all, delete-orphan")
    reservation = relationship("Reservation", back_populates="request", uselist=False, cascade="all, delete-orphan")

class AvailabilityRequestItem(Base):
    __tablename__ = "availability_request_items"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("availability_requests.id"), nullable=False)
    medicine_id = Column(Integer, ForeignKey("medicines.id"), nullable=False)
    required_quantity = Column(Integer, default=1, nullable=False)
    unit = Column(String(50), default="Strips", nullable=False)
    confirmed_quantity = Column(Integer, nullable=True)

    request = relationship("AvailabilityRequest", back_populates="items")
    medicine = relationship("Medicine")

class Reservation(Base):
    __tablename__ = "reservations"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(Integer, ForeignKey("availability_requests.id"), unique=True, nullable=False)
    pharmacy_id = Column(Integer, ForeignKey("pharmacies.id"), nullable=False)
    medicine_id = Column(Integer, ForeignKey("medicines.id"), nullable=False)
    quantity_reserved = Column(Integer, default=1, nullable=False)
    unit = Column(String(50), default="Strips", nullable=False)
    reserved_at = Column(DateTime, default=utc_now)
    expires_at = Column(DateTime, nullable=False)
    status = Column(String(30), default="ACTIVE") # ACTIVE, COLLECTED, EXPIRED, CANCELLED

    request = relationship("AvailabilityRequest", back_populates="reservation")
    pharmacy = relationship("Pharmacy")
    medicine = relationship("Medicine")

class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)
    pharmacy_id = Column(Integer, ForeignKey("pharmacies.id"), nullable=False)
    medicine_id = Column(Integer, ForeignKey("medicines.id"), nullable=False)
    quantity = Column(Integer, nullable=False)
    unit = Column(String(50), default="Strips", nullable=False)
    sale_date = Column(DateTime, default=utc_now, nullable=False)

    pharmacy = relationship("Pharmacy", back_populates="sales")
    medicine = relationship("Medicine")
