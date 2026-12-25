from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, PatientProfile, Pharmacy
from app.schemas import UserRegister, UserLogin, TokenResponse, UserResponse
from app.auth import hash_password, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=TokenResponse)
def register(user_in: UserRegister, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_in.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists."
        )

    role = user_in.role.lower()
    if role not in ("patient", "pharmacy"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Self-registration is only allowed for 'patient' or 'pharmacy' roles."
        )

    hashed_pw = hash_password(user_in.password)
    new_user = User(
        name=user_in.name,
        email=user_in.email.lower(),
        password_hash=hashed_pw,
        role=role
    )
    db.add(new_user)
    db.flush()

    pharmacy_id = None
    patient_id = None

    if user_in.role.lower() == "patient":
        profile = PatientProfile(
            user_id=new_user.id,
            phone=user_in.phone,
            address=user_in.address or "Indiranagar, Bengaluru",
            latitude=user_in.latitude or 12.9680,
            longitude=user_in.longitude or 77.6400
        )
        db.add(profile)
        db.flush()
        patient_id = profile.id
    elif user_in.role.lower() == "pharmacy":
        pharmacy = Pharmacy(
            user_id=new_user.id,
            name=user_in.pharmacy_name or f"{user_in.name}'s Pharmacy",
            address=user_in.pharmacy_address or "100 Ft Road, Indiranagar, Bengaluru",
            latitude=user_in.pharmacy_lat or 12.9719,
            longitude=user_in.pharmacy_lon or 77.6412,
            phone=user_in.pharmacy_phone or user_in.phone,
            verified=True
        )
        db.add(pharmacy)
        db.flush()
        pharmacy_id = pharmacy.id

    db.commit()
    db.refresh(new_user)

    pharmacy_name = user_in.pharmacy_name if user_in.role.lower() == "pharmacy" else None

    token = create_access_token(data={"sub": str(new_user.id), "role": new_user.role})

    user_resp = UserResponse(
        id=new_user.id,
        name=new_user.name,
        email=new_user.email,
        role=new_user.role,
        created_at=new_user.created_at,
        pharmacy_id=pharmacy_id,
        pharmacy_name=pharmacy_name,
        patient_id=patient_id
    )

    return TokenResponse(access_token=token, token_type="bearer", user=user_resp)

@router.post("/login", response_model=TokenResponse)
def login(login_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_in.email.lower()).first()
    if not user or not verify_password(login_in.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email address or password."
        )

    pharmacy_id = user.pharmacy.id if user.pharmacy else None
    pharmacy_name = user.pharmacy.name if user.pharmacy else None
    patient_id = user.patient_profile.id if user.patient_profile else None

    token = create_access_token(data={"sub": str(user.id), "role": user.role})
    user_resp = UserResponse(
        id=user.id,
        name=user.name,
        email=user.email,
        role=user.role,
        created_at=user.created_at,
        pharmacy_id=pharmacy_id,
        pharmacy_name=pharmacy_name,
        patient_id=patient_id
    )
    return TokenResponse(access_token=token, token_type="bearer", user=user_resp)

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    pharmacy_id = current_user.pharmacy.id if current_user.pharmacy else None
    pharmacy_name = current_user.pharmacy.name if current_user.pharmacy else None
    patient_id = current_user.patient_profile.id if current_user.patient_profile else None
    return UserResponse(
        id=current_user.id,
        name=current_user.name,
        email=current_user.email,
        role=current_user.role,
        created_at=current_user.created_at,
        pharmacy_id=pharmacy_id,
        pharmacy_name=pharmacy_name,
        patient_id=patient_id
    )
