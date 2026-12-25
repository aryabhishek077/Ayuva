from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field

# --- Auth Schemas ---
class UserRegister(BaseModel):
    name: str
    email: str
    password: str
    role: str = "patient" # patient, pharmacy, admin
    # Optional fields for patient
    phone: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    # Optional fields for pharmacy
    pharmacy_name: Optional[str] = None
    pharmacy_address: Optional[str] = None
    pharmacy_phone: Optional[str] = None
    pharmacy_lat: Optional[float] = None
    pharmacy_lon: Optional[float] = None

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    created_at: Optional[datetime] = None
    pharmacy_id: Optional[int] = None
    pharmacy_name: Optional[str] = None
    patient_id: Optional[int] = None

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

# --- Medicine Schemas ---
class MedicineBase(BaseModel):
    name: str
    generic_name: Optional[str] = None
    strength: str
    form: str
    default_unit: str = "Strips"
    category: Optional[str] = None

class MedicineCreate(MedicineBase):
    pass

class MedicineResponse(MedicineBase):
    id: int

    class Config:
        from_attributes = True

# --- Inventory Schemas ---
class InventoryCreate(BaseModel):
    medicine_id: int
    total_stock: int
    unit: str = "Strips"
    batch_number: Optional[str] = None
    expiry_date: Optional[datetime] = None

class InventoryUpdate(BaseModel):
    total_stock: Optional[int] = None
    reserved_stock: Optional[int] = None
    unit: Optional[str] = None
    batch_number: Optional[str] = None
    expiry_date: Optional[datetime] = None

class InventoryResponse(BaseModel):
    id: int
    pharmacy_id: int
    medicine_id: int
    medicine: MedicineResponse
    total_stock: int
    reserved_stock: int
    available_stock: int
    unit: str
    batch_number: Optional[str] = None
    expiry_date: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# --- Patient Medicine & Schedule Schemas ---
class MedicineScheduleCreate(BaseModel):
    reminder_time: str

class MedicineScheduleResponse(BaseModel):
    id: int
    reminder_time: str

    class Config:
        from_attributes = True

class PatientMedicineCreate(BaseModel):
    medicine_id: int
    dosage: str
    dosage_units: float = 1.0
    frequency: int = 2
    current_quantity: int = 30
    unit: str = "Tablets"
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    reminder_times: List[str] = []
    notes: Optional[str] = None

class PatientMedicineUpdate(BaseModel):
    dosage: Optional[str] = None
    dosage_units: Optional[float] = None
    frequency: Optional[int] = None
    current_quantity: Optional[int] = None
    unit: Optional[str] = None
    notes: Optional[str] = None

class MedicineLogCreate(BaseModel):
    patient_medicine_id: int
    scheduled_time: str
    status: str # TAKEN, MISSED

class MedicineLogResponse(BaseModel):
    id: int
    patient_medicine_id: int
    medicine_name: Optional[str] = None
    strength: Optional[str] = None
    form: Optional[str] = None
    scheduled_time: str
    status: str
    logged_at: datetime

    class Config:
        from_attributes = True

class PatientMedicineResponse(BaseModel):
    id: int
    patient_id: int
    medicine: MedicineResponse
    dosage: str
    dosage_units: float
    frequency: int
    current_quantity: int
    unit: str
    daily_consumption: float
    days_remaining: float
    is_refill_low: bool
    schedules: List[MedicineScheduleResponse] = []
    start_date: Optional[datetime] = None
    notes: Optional[str] = None

    class Config:
        from_attributes = True

# --- Prescription Schemas ---
class PrescriptionItemCreate(BaseModel):
    medicine_id: int
    required_quantity: int
    unit: str = "Strips"

class PrescriptionItemResponse(BaseModel):
    id: int
    medicine: MedicineResponse
    required_quantity: int
    unit: str

    class Config:
        from_attributes = True

class PrescriptionCreate(BaseModel):
    title: str
    doctor_name: Optional[str] = None
    file_url: Optional[str] = None
    items: List[PrescriptionItemCreate] = []

class PrescriptionResponse(BaseModel):
    id: int
    patient_id: int
    title: str
    doctor_name: Optional[str] = None
    file_url: Optional[str] = None
    created_at: datetime
    items: List[PrescriptionItemResponse] = []

    class Config:
        from_attributes = True

# --- Pharmacy & Search Schemas ---
class PharmacyResponse(BaseModel):
    id: int
    name: str
    address: str
    latitude: float
    longitude: float
    phone: Optional[str] = None
    verified: bool
    distance_km: Optional[float] = None
    road_distance_km: Optional[float] = None
    estimated_travel_time_mins: Optional[float] = None

    class Config:
        from_attributes = True

class PharmacySearchResult(BaseModel):
    pharmacy: PharmacyResponse
    matched_medicine: Optional[MedicineResponse] = None
    total_stock: int = 0
    reserved_stock: int = 0
    available_stock: int = 0
    unit: str = "Strips"
    is_available: bool = False
    status_label: str = "Out of Stock" # Available, Low Stock, Reserved, Out of Stock
    prototype_data_label: str = "Demonstration Inventory Layer"
    road_distance_km: Optional[float] = None
    travel_time_mins: Optional[float] = None
    route_geometry: Optional[List[List[float]]] = None # [[lon, lat], ...]

class PrescriptionPharmacyMatch(BaseModel):
    pharmacy: PharmacyResponse
    medicine_match_percentage: float
    quantity_fulfilment_percentage: float
    total_required_items: int
    fulfilled_items: int
    missing_medicines: List[str] = []
    is_complete_match: bool = False
    road_distance_km: Optional[float] = None
    travel_time_mins: Optional[float] = None

# --- Availability Request & Reservation Schemas ---
class RequestItemCreate(BaseModel):
    medicine_id: int
    required_quantity: int
    unit: str = "Strips"

class AvailabilityRequestCreate(BaseModel):
    pharmacy_id: int
    items: List[RequestItemCreate]
    note: Optional[str] = None

class AvailabilityRequestResponse(BaseModel):
    id: int
    patient_id: int
    patient_name: str
    pharmacy_id: int
    pharmacy_name: str
    status: str
    note: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    items: List[dict] = []
    reservation: Optional[dict] = None

class ReservationResponse(BaseModel):
    id: int
    request_id: int
    pharmacy_id: int
    pharmacy_name: str
    medicine_id: int
    medicine_name: str
    quantity_reserved: int
    unit: str
    reserved_at: datetime
    expires_at: datetime
    status: str
    seconds_remaining: int

# --- Sales & Analytics Schemas ---
class SaleCreate(BaseModel):
    medicine_id: int
    quantity: int
    unit: str = "Strips"
    sale_date: Optional[datetime] = None

class DemandPredictionResponse(BaseModel):
    medicine_id: int
    medicine_name: str
    strength: str
    form: str
    unit: str
    current_stock: int
    reserved_stock: int
    available_stock: int
    predicted_daily_demand: float
    historical_sales_days: int
    historical_data: List[dict]
    model_name: str = "Moving Average (Demand Forecasting)"
    disclaimer: str = "Demand prediction based on historical sales moving average. Prototype demonstration."

class StockCoverageResponse(BaseModel):
    medicine_id: int
    medicine_name: str
    available_stock: int
    predicted_daily_demand: float
    coverage_days: float
    coverage_status: str # Healthy (>14d), Moderate (7-14d), Low (<7d)

class ReorderPointResponse(BaseModel):
    medicine_id: int
    medicine_name: str
    predicted_daily_demand: float
    supplier_lead_time_days: int
    safety_stock: int
    reorder_point: float
    available_stock: int
    is_reorder_recommended: bool
    status_alert: str
