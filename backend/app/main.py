import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine, active_db_type
from app.seed import seed_database
from app.services.stock_service import release_expired_reservations
from app.database import SessionLocal

from app.routers import (
    auth, patients, prescriptions, pharmacies,
    inventory, requests, analytics, admin
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure tables exist, release expired reservations, seed demo data
    print(f"Starting Ayuva Backend (Active DB Engine: {active_db_type})...")
    Base.metadata.create_all(bind=engine)
    try:
        seed_database()
        db = SessionLocal()
        try:
            release_expired_reservations(db)
        finally:
            db.close()
    except Exception as e:
        print(f"Startup check warning: {e}")
    yield
    print("Shutting down Ayuva Backend.")

app = FastAPI(
    title="Ayuva - Healthcare & Medicine Availability Platform API",
    description="Your medicines. Managed. Found. Connected Patient and Pharmacy access platform.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Middleware to allow React frontend (local dev & preview ports)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(patients.router)
app.include_router(prescriptions.router)
app.include_router(pharmacies.router)
app.include_router(inventory.router)
app.include_router(requests.router)
app.include_router(analytics.router)
app.include_router(admin.router)

@app.get("/")
def root():
    return {
        "project": "Ayuva",
        "tagline": "Your medicines. Managed. Found.",
        "status": "Online",
        "version": "1.0.0",
        "database_type": active_db_type,
        "demo_cluster": "Indiranagar / Koramangala, Bengaluru (8 Pharmacies)",
        "demo_accounts": {
            "patient": {"email": "patient@ayuva.demo", "password": "password123"},
            "pharmacy_1": {"email": "pharmacy1@ayuva.demo", "password": "password123"},
            "pharmacy_2": {"email": "pharmacy2@ayuva.demo", "password": "password123"},
            "admin": {"email": "admin@ayuva.demo", "password": "password123"}
        }
    }
