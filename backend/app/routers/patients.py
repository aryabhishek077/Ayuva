from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import (
    User, PatientProfile, Medicine, PatientMedicine,
    MedicineSchedule, MedicineLog, Prescription
)
from app.schemas import (
    PatientMedicineCreate, PatientMedicineUpdate, PatientMedicineResponse,
    MedicineLogCreate, MedicineLogResponse, MedicineResponse, MedicineScheduleResponse
)
from app.auth import get_current_user, require_role

router = APIRouter(tags=["Patients & Medicines"])

def get_patient_profile(user: User, db: Session) -> PatientProfile:
    profile = db.query(PatientProfile).filter(PatientProfile.user_id == user.id).first()
    if not profile:
        profile = PatientProfile(
            user_id=user.id,
            phone="9876543210",
            address="100 Feet Rd, Indiranagar, Bengaluru",
            latitude=12.9680,
            longitude=77.6400
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile

@router.get("/patients/dashboard")
def get_patient_dashboard(
    current_user: User = Depends(require_role(["patient", "admin"])),
    db: Session = Depends(get_db)
):
    profile = get_patient_profile(current_user, db)
    meds = db.query(PatientMedicine).filter(PatientMedicine.patient_id == profile.id).all()

    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    today_schedule = []
    refill_alerts = []
    next_reminder = None

    for m in meds:
        daily_c = m.daily_consumption
        days_rem = m.days_remaining
        is_low = days_rem <= 5.0

        if is_low:
            refill_alerts.append({
                "patient_medicine_id": m.id,
                "medicine_id": m.medicine.id,
                "medicine_name": m.medicine.name,
                "strength": m.medicine.strength,
                "form": m.medicine.form,
                "current_quantity": m.current_quantity,
                "unit": m.unit,
                "days_remaining": days_rem,
                "daily_consumption": daily_c,
                "message": f"{m.medicine.name} {m.medicine.strength} is running low ({days_rem} days left)"
            })

        for sched in m.schedules:
            # Check if there's a log for today for this schedule
            log = (
                db.query(MedicineLog)
                .filter(
                    MedicineLog.patient_medicine_id == m.id,
                    MedicineLog.scheduled_time == sched.reminder_time,
                    MedicineLog.logged_at >= datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
                )
                .first()
            )
            item_status = log.status if log else "PENDING"

            today_schedule.append({
                "patient_medicine_id": m.id,
                "medicine_id": m.medicine.id,
                "medicine_name": m.medicine.name,
                "strength": m.medicine.strength,
                "form": m.medicine.form,
                "dosage": m.dosage,
                "notes": m.notes,
                "time": sched.reminder_time,
                "status": item_status,
                "log_id": log.id if log else None
            })

    # Sort today's schedule by time
    today_schedule.sort(key=lambda x: x["time"])

    # Find next pending reminder
    for s in today_schedule:
        if s["status"] == "PENDING":
            next_reminder = s
            break
    if not next_reminder and today_schedule:
        next_reminder = today_schedule[0]

    prescriptions_count = (
        db.query(Prescription)
        .filter(Prescription.patient_id == profile.id)
        .count()
    )

    # Greeting based on local time
    current_hour = datetime.now().hour
    if current_hour < 12:
        greeting = f"Good Morning, {current_user.name} 👋"
    elif current_hour < 17:
        greeting = f"Good Afternoon, {current_user.name} 👋"
    else:
        greeting = f"Good Evening, {current_user.name} 👋"

    return {
        "greeting": greeting,
        "patient_name": current_user.name,
        "total_medicines_scheduled": len(today_schedule),
        "next_reminder": next_reminder,
        "active_prescriptions_count": prescriptions_count,
        "refill_alerts": refill_alerts,
        "refill_alerts_count": len(refill_alerts),
        "today_schedule": today_schedule
    }

@router.get("/patient-medicines", response_model=List[PatientMedicineResponse])
def get_patient_medicines(
    current_user: User = Depends(require_role(["patient", "admin"])),
    db: Session = Depends(get_db)
):
    profile = get_patient_profile(current_user, db)
    meds = db.query(PatientMedicine).filter(PatientMedicine.patient_id == profile.id).all()
    results = []
    for m in meds:
        results.append(PatientMedicineResponse(
            id=m.id,
            patient_id=m.patient_id,
            medicine=MedicineResponse.model_validate(m.medicine),
            dosage=m.dosage,
            dosage_units=m.dosage_units or 1.0,
            frequency=m.frequency,
            current_quantity=m.current_quantity,
            unit=m.unit,
            daily_consumption=m.daily_consumption,
            days_remaining=m.days_remaining,
            is_refill_low=m.days_remaining <= 5.0,
            schedules=[MedicineScheduleResponse.model_validate(s) for s in m.schedules],
            start_date=m.start_date,
            notes=m.notes
        ))
    return results

@router.post("/patient-medicines", response_model=PatientMedicineResponse)
def add_patient_medicine(
    data: PatientMedicineCreate,
    current_user: User = Depends(require_role(["patient", "admin"])),
    db: Session = Depends(get_db)
):
    profile = get_patient_profile(current_user, db)
    med = db.query(Medicine).filter(Medicine.id == data.medicine_id).first()
    if not med:
        raise HTTPException(status_code=404, detail="Medicine not found.")

    pm = PatientMedicine(
        patient_id=profile.id,
        medicine_id=data.medicine_id,
        dosage=data.dosage,
        dosage_units=data.dosage_units,
        frequency=data.frequency,
        current_quantity=data.current_quantity,
        unit=data.unit,
        start_date=data.start_date or datetime.now(timezone.utc),
        end_date=data.end_date,
        notes=data.notes
    )
    db.add(pm)
    db.flush()

    # Add reminder times
    for t in data.reminder_times:
        sched = MedicineSchedule(patient_medicine_id=pm.id, reminder_time=t)
        db.add(sched)

    db.commit()
    db.refresh(pm)

    return PatientMedicineResponse(
        id=pm.id,
        patient_id=pm.patient_id,
        medicine=MedicineResponse.model_validate(pm.medicine),
        dosage=pm.dosage,
        dosage_units=pm.dosage_units,
        frequency=pm.frequency,
        current_quantity=pm.current_quantity,
        unit=pm.unit,
        daily_consumption=pm.daily_consumption,
        days_remaining=pm.days_remaining,
        is_refill_low=pm.days_remaining <= 5.0,
        schedules=[MedicineScheduleResponse.model_validate(s) for s in pm.schedules],
        start_date=pm.start_date,
        notes=pm.notes
    )

@router.put("/patient-medicines/{id}", response_model=PatientMedicineResponse)
def update_patient_medicine(
    id: int,
    data: PatientMedicineUpdate,
    current_user: User = Depends(require_role(["patient", "admin"])),
    db: Session = Depends(get_db)
):
    profile = get_patient_profile(current_user, db)
    pm = (
        db.query(PatientMedicine)
        .filter(PatientMedicine.id == id, PatientMedicine.patient_id == profile.id)
        .first()
    )
    if not pm:
        raise HTTPException(status_code=404, detail="Medication record not found.")

    if data.dosage is not None:
        pm.dosage = data.dosage
    if data.dosage_units is not None:
        pm.dosage_units = data.dosage_units
    if data.frequency is not None:
        pm.frequency = data.frequency
    if data.current_quantity is not None:
        pm.current_quantity = data.current_quantity
    if data.unit is not None:
        pm.unit = data.unit
    if data.notes is not None:
        pm.notes = data.notes

    db.commit()
    db.refresh(pm)

    return PatientMedicineResponse(
        id=pm.id,
        patient_id=pm.patient_id,
        medicine=MedicineResponse.model_validate(pm.medicine),
        dosage=pm.dosage,
        dosage_units=pm.dosage_units,
        frequency=pm.frequency,
        current_quantity=pm.current_quantity,
        unit=pm.unit,
        daily_consumption=pm.daily_consumption,
        days_remaining=pm.days_remaining,
        is_refill_low=pm.days_remaining <= 5.0,
        schedules=[MedicineScheduleResponse.model_validate(s) for s in pm.schedules],
        start_date=pm.start_date,
        notes=pm.notes
    )

@router.delete("/patient-medicines/{id}")
def delete_patient_medicine(
    id: int,
    current_user: User = Depends(require_role(["patient", "admin"])),
    db: Session = Depends(get_db)
):
    profile = get_patient_profile(current_user, db)
    pm = (
        db.query(PatientMedicine)
        .filter(PatientMedicine.id == id, PatientMedicine.patient_id == profile.id)
        .first()
    )
    if not pm:
        raise HTTPException(status_code=404, detail="Medication record not found.")
    db.delete(pm)
    db.commit()
    return {"message": "Medicine deleted successfully", "id": id}

@router.post("/medicine-logs", response_model=MedicineLogResponse)
def log_medicine_intake(
    data: MedicineLogCreate,
    current_user: User = Depends(require_role(["patient", "admin"])),
    db: Session = Depends(get_db)
):
    profile = get_patient_profile(current_user, db)
    pm = (
        db.query(PatientMedicine)
        .filter(PatientMedicine.id == data.patient_medicine_id, PatientMedicine.patient_id == profile.id)
        .first()
    )
    if not pm:
        raise HTTPException(status_code=404, detail="Medication schedule not found.")

    normalized_status = data.status.upper()
    if normalized_status not in ("TAKEN", "MISSED"):
        raise HTTPException(status_code=400, detail="Status must be 'TAKEN' or 'MISSED'.")

    new_log = MedicineLog(
        patient_medicine_id=pm.id,
        scheduled_time=data.scheduled_time,
        status=normalized_status,
        logged_at=datetime.now(timezone.utc)
    )
    db.add(new_log)

    # If marked TAKEN, decrement current quantity
    if normalized_status == "TAKEN":
        consumed = max(1, int(round(pm.dosage_units or 1)))
        pm.current_quantity = max(0, (pm.current_quantity or 0) - consumed)

    db.commit()
    db.refresh(new_log)
    return MedicineLogResponse(
        id=new_log.id,
        patient_medicine_id=new_log.patient_medicine_id,
        medicine_name=pm.medicine.name if pm.medicine else None,
        strength=pm.medicine.strength if pm.medicine else None,
        form=pm.medicine.form if pm.medicine else None,
        scheduled_time=new_log.scheduled_time,
        status=new_log.status,
        logged_at=new_log.logged_at,
    )

@router.get("/medicine-logs", response_model=List[MedicineLogResponse])
def get_medicine_logs(
    current_user: User = Depends(require_role(["patient", "admin"])),
    db: Session = Depends(get_db)
):
    profile = get_patient_profile(current_user, db)
    logs = (
        db.query(MedicineLog)
        .join(PatientMedicine)
        .filter(PatientMedicine.patient_id == profile.id)
        .order_by(MedicineLog.logged_at.desc())
        .limit(100)
        .all()
    )
    return [
        MedicineLogResponse(
            id=l.id,
            patient_medicine_id=l.patient_medicine_id,
            medicine_name=l.patient_medicine.medicine.name if l.patient_medicine and l.patient_medicine.medicine else None,
            strength=l.patient_medicine.medicine.strength if l.patient_medicine and l.patient_medicine.medicine else None,
            form=l.patient_medicine.medicine.form if l.patient_medicine and l.patient_medicine.medicine else None,
            scheduled_time=l.scheduled_time,
            status=l.status,
            logged_at=l.logged_at,
        )
        for l in logs
    ]

@router.get("/medicines", response_model=List[MedicineResponse])
def get_all_medicines(db: Session = Depends(get_db)):
    meds = db.query(Medicine).order_by(Medicine.name.asc()).all()
    return [MedicineResponse.model_validate(m) for m in meds]
