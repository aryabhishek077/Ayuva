# Ayuva - Connected Healthcare & Medicine Availability Platform MVP

> **"Your medicines. Managed. Found."**  
> *"From medicine reminders to finding where your medicine is available."*

---

## Executive Overview
Ayuva is a full-stack, connected healthcare and medicine-access web application MVP bridging patients and pharmacies. It manages patient medications, schedules, and low-refill alerts on one side, while connecting patients to real nearby pharmacies with prototype inventory matching, availability confirmation, real turn-by-turn road routing, 15-minute temporary reservations, and predictive pharmacy stock intelligence on the other.

---

## Architecture & Technology Stack

```
                     ┌────────────────────────────────────────────────────────┐
                     │                 Ayuva Web Application                  │
                     │          (React 18 + Vite + Tailwind CSS)              │
                     │  - Custom Pink & White Healthcare Design System        │
                     │  - Leaflet Map with OSRM Road Polyline Layer           │
                     │  - Recharts Demand Forecasting (Moving Average)        │
                     │  - In-App Medicine Reminder Center                     │
                     └───────────────────────────┬────────────────────────────┘
                                                 │ REST API (Bearer JWT Auth)
                                                 ▼
                     ┌────────────────────────────────────────────────────────┐
                     │               FastAPI Python Backend                   │
                     │  - Auth & Role-Based Access Control                    │
                     │  - Haversine Filter & OSRM Routing Bridge              │
                     │  - Compound Medicine Matching (Name + Strength + Form) │
                     │  - Unit-Aware Prescription & Quantity Match Engine     │
                     │  - Reserved Stock Ledger with 15-Min Expiry Release    │
                     │  - Demand Forecasting Engine & Reorder Point (ROP)     │
                     └───────────────────────────┬────────────────────────────┘
                                                 │ SQLAlchemy ORM
                                                 ▼
                     ┌────────────────────────────────────────────────────────┐
                     │          PostgreSQL Database (Primary)                 │
                     │   (Automatic SQLite dev fallback enabled if Postgres   │
                     │    service is not running on localhost:5432)           │
                     └────────────────────────────────────────────────────────┘
```

### Frontend
- **Framework**: React 18, Vite, React Router v6
- **Styling**: Tailwind CSS with custom Ayuva Pink & White palette (`#E85D8A`, `#FFF8FA`, `#FCE4EC`, `#F8BBD0`, `#2D1B24`)
- **Icons & Visuals**: Lucide React
- **Data Visualizations**: Recharts (Moving Average Sales curve and demand trend)
- **Maps & Geolocation**: Browser Geolocation API + Leaflet + OpenStreetMap + OSRM Public Driving Routing Service

### Backend
- **Framework**: Python 3.13 + FastAPI + Uvicorn
- **ORM & Data Layer**: SQLAlchemy 2.0 + PostgreSQL (`psycopg2-binary`) with seamless local SQLite fallback
- **Authentication**: JWT (`pyjwt`) + Password Hashing (`bcrypt`)
- **Calculations & Logic**:
  - **Haversine Distance**: Linear geographic distance filtering
  - **OSRM Driving API**: True turn-by-turn road geometry, actual road distance (km), and driving time (minutes)
  - **Compound Medicine Matching**: Evaluates `Name + Strength + Form`
  - **Explicit Units**: Strips, Tablets, Capsules, Bottles, Boxes, Syrups
  - **Reserved Stock Ledger**: $\text{Available} = \text{Total} - \text{Reserved}$; auto-releases expired 15-min reservations
  - **Demand Forecasting**: Transparent Moving Average ($\sum \text{Sales} / N$)
  - **Reorder Point**: $(\text{Daily Demand} \times \text{Lead Time}) + \text{Safety Stock}$

---

## 1-Click Quick Demo Accounts

A floating **Demo Switcher** is included in the top navigation bar for immediate persona switching:

| Persona | Role | Email | Password | Pre-configured State |
|---|---|---|---|---|
| **Demo Patient** | `patient` | `patient@ayuva.demo` | `password123` | Rahul Sharma. 100 Ft Rd Bengaluru. Paracetamol low-refill alert (3 days left), 3 daily schedules, active chronic prescription. |
| **Demo Pharmacy 1** | `pharmacy` | `pharmacy1@ayuva.demo` | `password123` | Apollo Pharmacy - 100 Ft Road. In-stock for Paracetamol 500mg, 30 days of sales history, receives patient requests. |
| **Demo Pharmacy 2** | `pharmacy` | `pharmacy2@ayuva.demo` | `password123` | MedPlus Pharmacy - CMH Road. Low stock for Paracetamol 500mg, in-stock for Cetirizine. |
| **Demo Admin** | `admin` | `admin@ayuva.demo` | `password123` | Ayuva Administrator. Oversight of users, pharmacies, active reservations, and network statistics. |

---

## Verified Bengaluru Demo Cluster

All 8 demo pharmacies are placed in a single contiguous ~4 km geographic cluster in Bengaluru East (Indiranagar / Koramangala / Domlur / Ulsoor) to ensure authentic turn-by-turn road routing and distance calculations:

1. **Apollo Pharmacy - 100 Ft Road** (12.9719° N, 77.6412° E)
2. **MedPlus Pharmacy - CMH Road** (12.9784° N, 77.6443° E)
3. **Wellness Forever - Koramangala** (12.9352° N, 77.6245° E)
4. **Guardian Pharmacy - Domlur** (12.9609° N, 77.6387° E)
5. **Frank Ross Pharmacy - Ulsoor** (12.9733° N, 77.6271° E)
6. **Sanjivani Chemist - Old Airport Rd** (12.9592° N, 77.6521° E)
7. **Noble Medicals - Thippasandra** (12.9748° N, 77.6598° E)
8. **Trust Chemists - 12th Main** (12.9691° N, 77.6349° E)

---

## Step-by-Step Complete Demo Flow

### Scenario A: Low Refill Alert → Find Medicine → Confirm → 15-Minute Reservation → OSRM Routing
1. Open the application at `http://localhost:3000`.
2. Click **👤 Patient (Rahul)** on the Quick Evaluator Launchpad.
3. On the **Patient Dashboard**, observe:
   - Greeting: *"Good Morning, Rahul Sharma 👋"*
   - Today's schedule with dosage times (08:00 AM, 01:00 PM, 09:00 PM).
   - **Refill Alert Banner**: *"⚠ Refill Soon: Paracetamol 500mg (Tablet) supply running low — 3 days left (6 tablets remaining)"*.
4. Click **[ Find Medicine Nearby ]** on the refill banner.
5. The **Medicine Finder** opens with `Paracetamol`, `500mg`, and `Tablet` prefilled.
6. The system calculates Haversine filtering and retrieves live **OSRM road routes**.
7. Observe **Apollo Pharmacy - 100 Ft Road**:
   - Road distance: `1.0 km actual road (1.8 mins travel)`.
   - Demo Inventory Layer: `60 strips total • 0 reserved • 60 strips available`.
8. Click **[ Request Confirmation ]**:
   - Status updates to `⏳ Waiting for Confirmation...`.
9. Use the **Demo Switcher** in the top navbar and click **🏥 Pharmacy 1 (Apollo)**.
10. On the **Pharmacy Portal**, click **Incoming Requests**:
    - Observe the new request for Paracetamol 500mg Tablet (2 Strips).
    - Click **[ Confirm Available ]**.
11. Switch back to **👤 Patient (Rahul)** using the Demo Switcher.
12. On the Medicine Finder card:
    - Status is now **✓ CONFIRMED**.
    - Click **[ Reserve for 15 Minutes ]**.
13. Stock is locked into `reserved_stock`, visible available stock drops to 58 strips, and the **15-Minute Active Reservation hold** begins!
14. Click **[ Get Road Directions ]** to view the pink turn-by-turn road route drawn directly on the interactive Leaflet map!

---

### Scenario B: Multi-Medicine Prescription Fulfilment
1. Navigate to **Prescriptions** from the top navbar.
2. Select the prescription: **"Monthly Chronic Care Rx"** (Paracetamol 500mg Tablet, Cetirizine 10mg Tablet, Vitamin D3 60k Capsule).
3. Click **[ Find All Medicines (Prescription Fulfilment Match) ]**.
4. The system evaluates multi-item stock across all pharmacies and calculates:
   - **Medicine Match %**: $\frac{\text{Fulfilled Items}}{\text{Total Required Items}} \times 100$
   - **Quantity Match %**: $\min(\frac{\text{Available}}{\text{Required}}, 1.0)$
5. Notice **Apollo Pharmacy** is highlighted at the top as **100% Complete Prescription** with `1.0 km road distance`, while incomplete pharmacies detail missing items.

---

### Scenario C: Pharmacy Demand Forecasting & Reorder Point (ROP)
1. Switch to **🏥 Pharmacy 1 (Apollo)**.
2. Click the **Demand Forecasting** tab.
3. Examine the **Recharts Line Chart**:
   - 30 days of historical unit sales fluctuating around ~24–26 units/day.
   - The orange dashed line illustrates the **Moving Average Demand Forecast** ($24.93\text{ units/day}$).
4. Check the **Stock Coverage** card:
   - Stock coverage days calculated as $\text{Available Stock} / \text{Daily Demand}$.
5. Check the **Reorder Point (ROP)** calculator:
   - Evaluated as $(\text{Daily Demand} \times \text{Lead Time}) + \text{Safety Stock}$.
   - If stock falls below ROP, the yellow banner alerts: *"⚠ Reorder Recommended"*.

---

## Running the Application Locally

### Prerequisites
- Python 3.10+ (Python 3.13 tested)
- Node.js 18+ (Node.js 24 LTS tested)

### Starting the Servers

#### Option A: Quick Scripts
- Run `start_backend.bat` in one terminal window.
- Run `start_frontend.bat` in another terminal window.
- Or execute `start_all.bat`.

#### Option B: Manual Commands
```bash
# Terminal 1: Backend
cd backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# Terminal 2: Frontend
cd frontend
npm run dev
```

Visit **`http://localhost:3000`** in your browser to explore Ayuva!
