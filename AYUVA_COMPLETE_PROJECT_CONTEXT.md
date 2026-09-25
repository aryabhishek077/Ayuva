# AYUVA: COMPLETE PROJECT CONTEXT & TECHNICAL SYSTEM DOCUMENTATION

> **Document Purpose**: Comprehensive, authoritative, and implementation-verified project context document for **AYUVA**. This file is written so that any AI system, judge, presentation designer, scriptwriter, or technical evaluator can understand the complete codebase, system architecture, database structure, algorithmic models, user experiences, and strategic value propositions without access to prior conversation logs.
>
> **Project Root**: `aayuvhackathon/`  
> **Status**: Working Full-Stack Web Application Prototype (MVP)  
> **Verification Date**: September 2026 (Live Codebase & SQLite/Postgres Verified)

---

## TABLE OF CONTENTS
1. [Project Identity](#1-project-identity)
2. [The Real Problem](#2-the-real-problem)
3. [Ayuva Solution](#3-ayuva-solution)
4. [Current Prototype vs Future Vision](#4-current-prototype-vs-future-vision)
5. [Technical Architecture](#5-technical-architecture)
6. [Mathematical Model — Haversine Formula](#6-mathematical-model--haversine-formula)
7. [Medicine Search Logic](#7-medicine-search-logic)
8. [Map and Location System](#8-map-and-location-system)
9. [Pharmacy Data and Inventory](#9-pharmacy-data-and-inventory)
10. [Patient Experience](#10-patient-experience)
11. [Pharmacy Manager Experience](#11-pharmacy-manager-experience)
12. [Why Pharmacies Would Participate](#12-why-pharmacies-would-participate)
13. [What Makes Ayuva Different](#13-what-makes-ayuva-different)
14. [Expandability and Market Potential](#14-expandability-and-market-potential)
15. [Complete User Journey](#15-complete-user-journey)
16. [Complete Data Flow](#16-complete-data-flow)
17. [Current Limitations](#17-current-limitations)
18. [Presentation / PPT Context](#18-presentation--ppt-context)
19. [Generated Visual / Image Context](#19-generated-visual--image-context)
20. [Prototype Video Context](#20-prototype-video-context)
21. [One-Page Ayuva Truth Summary](#21-one-page-ayuva-truth-summary)

---

## 1. PROJECT IDENTITY

### What is AYUVA?
**AYUVA** is a full-stack connected healthcare and medicine-access platform designed to bridge the critical gap between patients searching for urgent or chronic medications and the real-time inventory of nearby local pharmacies. Its core product ethos is summarized by the tagline:  
> *"Your medicines. Managed. Found."*  
> *"From medicine reminders to finding where your medicine is available."*

### What Real-World Problem Does AYUVA Solve?
When an individual or family member requires a specific medicine (an antibiotic, pediatric syrup, inhaler, chronic hypertension tablet, or specialized injection), they frequently face a severe information asymmetry: **they do not know which physical store nearby actually has the medicine in stock right now.** 

Patients end up frantically calling random medical stores or driving from chemist to chemist in distress. AYUVA solves this **medicine availability discovery problem** by enabling instant, location-aware search across nearby pharmacies before the patient leaves their home.

### Central / Core Concept of AYUVA
The central concept of AYUVA is **decentralized inventory visibility**. Instead of attempting to stock all medicines in a centralized dark-store warehouse or building an expensive delivery fleet, AYUVA indexes and networks existing neighborhood pharmacies (chemists and druggists), making their local inventory digitally discoverable and reserveable for walk-in pickup or direct fulfillment.

### What Makes AYUVA Different from a Normal Medicine Delivery Platform?
**CRITICAL CONCEPT TO PRESERVE**:  
**AYUVA is NOT primarily a 10-minute or 2-hour quick medicine delivery platform.**

| Dimension | Conventional Medicine Delivery Platforms | AYUVA Connected Healthcare Platform |
|---|---|---|
| **Primary Goal** | Hyperlocal or courier package delivery to doorstep | Instant discovery of local medicine availability & reservation |
| **Fulfillment Channel** | Proprietary dark stores or selected delivery partner fulfillment | Walk-in store pickup by patient, with confirmed reservation |
| **Geographic Reach** | High-density metropolitan tier-1 zones with high delivery density | Applicable everywhere: urban, suburban, semi-urban, and rural areas |
| **Inventory Reliance** | Requires massive capital for regional warehousing and delivery fleets | Leverages already existing, dispersed neighborhood retail pharmacy stock |
| **Stock Certainty** | User orders, waits 30–60 mins, often gets canceled if dark store is out of stock | User confirms availability before traveling or requests temporary hold |
| **Pharmacy Incentive** | Competes with or disintermediates local retail chemists | Digitally empowers local chemists, driving walk-in customers and demand signals |

### Primary Value Proposition
- **For Patients**: Peace of mind and zero wasted travel. Search any medicine by brand or compound, calculate the exact distance to the nearest stocking chemist, verify availability, request a 15-minute reservation hold, and get turn-by-turn road directions.
- **For Pharmacies**: Instant digital visibility without expensive e-commerce overhead, converted walk-in customer demand, reduction of dead inventory, and predictive demand analytics to order the right medicines before stockouts occur.

---

## 2. THE REAL PROBLEM

### The Distinction: Delivery Problem vs. Medicine Availability Discovery Problem
In modern digital healthcare, significant venture investment has gone into the *"delivery problem"* (dispatching a rider with a package). However, healthcare crises do not arise from a lack of delivery couriers; they arise from a **discovery breakdown**:

```
THE REAL PAIN POINT: "THE DISCOVERY BREAKDOWN"

Patient Needs Specific Medicine URGENTLY
                  │
        ┌─────────┴─────────┐
        ▼                   ▼
  Delivery Apps        Local Travel
  - "Out of stock"     - Drive to Store #1 -> "Unavailable"
  - "Delivery in 48h"  - Drive to Store #2 -> "Unavailable"
  - Uncovered Pin Code - Call Store #3 -> No response / busy
        │                   │
        └─────────┬─────────┘
                  ▼
   Patients Lose Critical Time
   Chemists Lose Paying Customers
```

### Patient-Side Pain Points
1. **Urgent Need vs. Information Void**: A patient discharged from a hospital or suffering acute illness needs an antibiotic (e.g., Amoxicillin 500mg or Azithromycin 500mg). They have no way to query local retail inventory.
2. **Exhausting Physical Search**: The patient or their family member physically drives or walks from shop to shop in the heat or late at night.
3. **Unreliable Phone Calls**: Dialing phone numbers found on Google Maps often yields unanswered calls, busy lines, or pharmacists who cannot check shelves while serving walk-in queues.
4. **Delivery App Blindspots**:
   - Quick-commerce delivery dark stores stock fast-moving consumer items (pain relief sprays, basic paracetamol, bandages), but frequently lack specialized prescription dosages or formulations.
   - Standard online pharmacies deliver via courier in 24 to 72 hours—useless for acute fever, antibiotic courses, or sudden refills.
   - Semi-urban, suburban, and rural pin codes have virtually zero quick-delivery coverage.
5. **Formulation & Strength Mismatch**: A patient might find Paracetamol, but not the prescribed 650mg tablet or 120mg/5ml pediatric suspension.

### Pharmacy-Side Pain Points
1. **Digital Invisibility**: Thousands of licensed neighborhood chemists hold deep inventories worth lakhs of rupees, but remain completely invisible to patients searching online just 400 meters away.
2. **Lost Footfall to Monopolies**: Big-chain e-pharmacies draw customers away simply because they offer digital apps, even though the neighborhood chemist could fulfill the need within 10 minutes.
3. **No Demand Visibility**: Independent pharmacists order stock based on intuition or past distributor orders, with zero data on what nearby patients are currently searching for or needing.
4. **Expiring Dead Stock**: Valuable medicines sit on shelves until expiry, resulting in financial loss, while patients in adjacent sectors are actively looking for them.

---

## 3. AYUVA SOLUTION

### The Step-by-Step Solution Architecture
AYUVA transforms medicine discovery into a verified, transparent 12-step pipeline:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        AYUVA PATIENT DISCOVERY FLOW                    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
1. Patient Input                    ▼
   Patient enters medicine name (e.g., "Amoxicillin") or selects from prescription.
                                    │
2. Compound Parsing                 ▼
   System parses Compound Parameters: Name + Strength (500mg) + Form (Capsule).
                                    │
3. Coordinate Acquisition           ▼
   System acquires patient location via Browser GPS or chosen Demo Cluster.
                                    │
4. Proximity Math (Haversine)       ▼
   Haversine formula calculates linear distance (km) to all registered stores.
                                    │
5. Radius Filter                    ▼
   Strictly filters stores within user-selected radius (1 km, 2 km, 3 km, 5 km, 10 km).
                                    │
6. Inventory Evaluation             ▼
   Checks stock ledger for each store: Total Stock vs. Active Reserved Stock.
                                    │
7. Categorized Display              ▼
   Displays verified status:
   - "Available in Demo Inventory (X units)"
   - "Availability requires confirmation"
   - "Not available in demo inventory"
                                    │
8. Turn-by-Turn Road Routing        ▼
   OSRM routing engine calculates actual driving distance (km) and driving time (mins).
                                    │
9. Availability Request             ▼
   Patient clicks [ Request Availability ] -> status moves to "PENDING".
                                    │
10. Pharmacist Confirmation         ▼
   Pharmacist clicks [ Confirm Available ] -> status moves to "CONFIRMED".
                                    │
11. 15-Minute Temporary Hold        ▼
   Patient clicks [ Reserve for 15 Minutes ] -> locks stock in ledger, starts timer.
                                    │
12. Store Pickup & Demand Signal    ▼
   Patient walks in and collects medicine. System logs search/request demand trends.
```

### Multi-Medicine Prescription Fulfillment Engine
In addition to single-medicine search, AYUVA provides a **Multi-Medicine Prescription Fulfillment Engine**:
- A patient can save a chronic prescription containing multiple items (e.g., Amoxicillin 500mg + Cetirizine 10mg + Vitamin D3 60k).
- AYUVA queries all pharmacies within range and computes:
  $$\text{Medicine Match \%} = \left( \frac{\text{Fulfilled Items Count}}{\text{Total Required Items Count}} \right) \times 100$$
  $$\text{Quantity Match \%} = \frac{1}{N} \sum_{i=1}^{N} \min\left( \frac{\text{Available Quantity}_i}{\text{Required Quantity}_i}, 1.0 \right) \times 100$$
- Pharmacies are dynamically ranked:
  1. Complete matches first ($100\%$ fulfilled)
  2. Partial matches with highest fulfilled ratio
  3. Shortest road travel time

---

## 4. CURRENT PROTOTYPE VS FUTURE VISION

To preserve complete academic and technical integrity, the following matrix delineates what is **actively implemented in code** versus **future vision**:

| Feature / Capability | Implementation Level | Implementation Details in Active Codebase | Future Commercial Vision |
|---|---|---|---|
| **Medicine Compound Search** | `FULLY IMPLEMENTED` | Evaluates compound `Name + Strength + Form`. Supported by frontend brand-parsing (`parseSearchInput`) and SQL `ilike` compound queries. | AI-driven optical character recognition (OCR) of handwritten doctor prescriptions. |
| **Haversine Distance Filter** | `FULLY IMPLEMENTED` | Mathematical formula in Python backend (`routing.py:haversine_distance`) and frontend map filter. Strict radius boundaries ($1, 2, 3, 5, 10\text{ km}$). | Dynamic road-traffic-adjusted radius isochrones (travel time polygons). |
| **Real Turn-by-Turn Routing** | `FULLY IMPLEMENTED` | Live integration with Public OSRM driving engine (`routing.py:get_osrm_route`). Retrieves real road geometry polyline, driving km, and travel minutes. | Real-time GPS vehicle tracking of patient arrival for curbside pickup. |
| **Interactive Satellite Map** | `FULLY IMPLEMENTED` | Leaflet.js with Esri World Imagery (Satellite) and CartoDB Positron (Standard) tile layers. Interactive markers, popups, and radius circles. | Indoor 3D mall and hospital pharmacy mapping. |
| **15-Minute Temporary Reservation** | `FULLY IMPLEMENTED` | Reserved stock ledger: $\text{Available} = \text{Total} - \text{Reserved}$. Backend `release_expired_reservations()` auto-expires holds after 15 minutes. | Digital advance escrow payment (UPI / Credit Card) with OTP-verified pickup. |
| **Live OpenStreetMap Dynamic Sync** | `FULLY IMPLEMENTED` | Dynamic query to OpenStreetMap Nominatim API (`places_service.py`) around real GPS coordinates; automatically discovers and registers real physical pharmacies. | Direct government drug licensing authority registry sync (CDSCO/FDA). |
| **Demand Forecasting & ROP** | `FULLY IMPLEMENTED` | Moving Average model ($\sum \text{Sales} / N$ over 30 days), Stock Coverage Days ($\text{Stock} / \text{Demand}$), and Reorder Point formula ($(\text{Demand} \times \text{Lead Time}) + \text{Safety Stock}$). | Machine learning time-series (ARIMA / LSTM) incorporating local epidemic outbreak spikes. |
| **Prescription Vault & Refill Alerts** | `FULLY IMPLEMENTED` | Patient medicine tracking, automated daily consumption calculation, $\le 5\text{-day}$ low-refill alert banners with 1-click nearby search pre-filling. | Direct electronic health record (EHR) sync with hospital management systems (HL7/FHIR). |
| **Pharmacy Inventory Data** | `DEMO / MOCK SEED` | Pre-configured realistic datasets for Navi Mumbai (Adai/Panvel, Nerul, Vashi, Kharghar) and simulated demo stock for dynamic OSM discoveries. | Real-time POS/ERP automated sync (Marg ERP, Busy, MedSys, SAP). |
| **Hyperlocal Delivery Network** | `NOT IN SCOPE / FUTURE` | Deliberately omitted. The prototype focuses strictly on availability discovery and walk-in store pickup. | Optional third-party courier dispatch (e.g., Dunzo, Porter, Shadowfax) as a secondary convenience. |

---

## 5. TECHNICAL ARCHITECTURE

The AYUVA application is engineered as a decoupled modern web application with a FastAPI REST backend and a React single-page application frontend.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        AYUVA FULL-STACK ARCHITECTURE                   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                      HTTP / REST (JSON API + JWT Auth)
                                    │
      ┌─────────────────────────────┴─────────────────────────────┐
      ▼                                                           ▼
┌───────────────────────────────┐               ┌────────────────────────────────┐
│       FRONTEND CLIENT         │               │         BACKEND ENGINE         │
│   (React 18.2.0 + Vite 5.2.8) │               │      (FastAPI + Python 3.13)   │
├───────────────────────────────┤               ├────────────────────────────────┤
│ • React Router v6.22.3        │               │ • SQLAlchemy 2.0 ORM           │
│ • Tailwind CSS 3.4.3          │               │ • Uvicorn ASGI Server          │
│ • Custom Blue/Pastel SaaS UI  │               │ • PyJWT & Passlib (Bcrypt)     │
│ • Leaflet 1.9.4 + React-Leaflet│               │ • Pydantic v2 Validation       │
│ • Recharts 2.12.3 Data Viz    │               │ • Nominatim OSM Client         │
│ • Lucide React Icons          │               │ • Project-OSRM Routing Bridge  │
│ • Axios Interceptors          │               │ • Background Expiry Engine     │
└───────────────────────────────┘               └────────────────┬───────────────┘
                                                                 │
                                                    SQLAlchemy Database Engine
                                                                 │
                                                ┌────────────────┴───────────────┐
                                                ▼                                ▼
                                     ┌─────────────────────┐          ┌───────────────────┐
                                     │ PostgreSQL (Prod)   │          │ SQLite Fallback   │
                                     │ localhost:5432      │          │ (backend/ayuva.db)│
                                     └─────────────────────┘          └───────────────────┘
```

### Technology Stack Details

#### 1. Frontend Framework & Libraries
- **Core Engine**: React 18.2.0 bundled with Vite 5.2.8.
- **Routing**: `react-router-dom` v6.22.3. Includes role-based route guards (`ProtectedRoute`, `PatientOnlyRoute`, `RootRoute`).
- **Styling Architecture**: Tailwind CSS 3.4.3 with a custom professional healthcare design system:
  - Primary Brand Blue: `#0072D8` (Buttons, active tabs, route paths)
  - Dark Slate Text: `#1E293B`
  - Subtle Muted Gray: `#64748B`
  - Soft Pastel Metric Cards:
    - Pale Green (`#2E7D32`, background `#E8F5E9`)
    - Pale Aqua (`#00838F`, background `#E0F7FA`)
    - Muted Peach (`#D84315`, background `#FBE9E7`)
    - Soft Lavender (`#512DA8`, background `#EDE7F6`)
- **Maps & Geolocation**:
  - `leaflet` v1.9.4 and `react-leaflet` v4.2.1.
  - Browser Geolocation API with reverse-geocoding via OpenStreetMap Nominatim.
  - Esri World Imagery (Satellite tiles) + CartoDB Positron (Standard tiles).
- **Data Visualizations**: `recharts` v2.12.3.
  - Responsive line charts with dual series: daily actual sales curve + dashed moving average forecast trend line.
  - Donut and pie charts for inventory distribution and medicine adherence.
  - Categorical bar charts for weekly intake and demand comparisons.
- **Icons**: `lucide-react` v0.364.0.

#### 2. Backend Framework & Services
- **Language & Runtime**: Python 3.13.
- **Web API Framework**: FastAPI with automatic OpenAPI/Swagger documentation at `/docs`.
- **Database Engine**: SQLAlchemy 2.0 ORM with hybrid database configuration (`backend/app/database.py`):
  - Automatically connects to PostgreSQL if available (`postgresql://postgres:postgres@localhost:5432/ayuva_db`).
  - Gracefully falls back to local SQLite database (`sqlite:///./ayuva.db`) if PostgreSQL is offline.
- **Authentication**: JWT tokens signed with HMAC-SHA256 (`pyjwt`), password hashing using `bcrypt`.
- **Background Tasks**: Built-in lazy cache release: every inventory search or reservation check triggers `release_expired_reservations(db)` to ensure real-time stock ledger correctness without requiring external Redis or Celery daemons.

#### 3. Database Schema & Models (`backend/app/models.py`)
- `users`: Core authentication identity (`id`, `name`, `email`, `password_hash`, `role` [`patient`, `pharmacy`, `admin`]).
- `patient_profiles`: Patient coordinates, phone, address linked to `users`.
- `pharmacies`: Pharmacy physical store metadata (`name`, `address`, `latitude`, `longitude`, `phone`, `verified`).
- `medicines`: Canonical catalog with compound unique constraint: `UniqueConstraint("name", "strength", "form")`.
- `inventory`: Pharmacy stock ledger (`pharmacy_id`, `medicine_id`, `total_stock`, `reserved_stock`, `unit`, `batch_number`, `expiry_date`).
- `patient_medicines`: Patient chronic medication tracker (`dosage`, `dosage_units`, `frequency`, `current_quantity`, `unit`, `days_remaining`).
- `medicine_schedules`: Specific reminder timestamps (e.g. `09:00 AM`, `09:00 PM`).
- `medicine_logs`: Patient intake logs (`TAKEN`, `MISSED`, `PENDING`).
- `prescriptions` & `prescription_items`: Digital prescriptions with required items and quantities.
- `availability_requests` & `availability_request_items`: Bidirectional patient-to-pharmacy availability inquiries.
- `reservations`: 15-minute temporary inventory holds (`quantity_reserved`, `reserved_at`, `expires_at`, `status`).
- `sales`: Historical sales transaction ledger for demand forecasting (`pharmacy_id`, `medicine_id`, `quantity`, `sale_date`).

---

## 6. MATHEMATICAL MODEL — HAVERSINE FORMULA

A core technical strength of AYUVA is its deterministic spatial proximity calculation. The platform does **not** employ arbitrary scoring algorithms or fake AI distance rankings. It computes true great-circle distance using the **Haversine Formula**.

### The Mathematical Formula

$$\Delta \phi = \phi_2 - \phi_1 \quad (\text{difference in latitude in radians})$$
$$\Delta \lambda = \lambda_2 - \lambda_1 \quad (\text{difference in longitude in radians})$$

$$a = \sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1) \cdot \cos(\phi_2) \cdot \sin^2\left(\frac{\Delta \lambda}{2}\right)$$

$$c = 2 \cdot \operatorname{atan2}\left(\sqrt{a}, \sqrt{1 - a}\right)$$

$$d = R \cdot c$$

Where:
- $\phi_1, \lambda_1$: Latitude and longitude of the patient in radians ($\text{degrees} \times \frac{\pi}{180}$)
- $\phi_2, \lambda_2$: Latitude and longitude of the pharmacy in radians
- $R$: Mean radius of the Earth ($6,371.0\text{ km}$)
- $d$: Great-circle linear distance between patient and pharmacy in kilometers

### Python Backend Implementation (`backend/app/services/routing.py`)
```python
import math

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371.0  # Earth radius in kilometers

    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (math.sin(delta_phi / 2.0) ** 2 +
         math.cos(phi1) * math.cos(phi2) * (math.sin(delta_lambda / 2.0) ** 2))
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))

    return round(R * c, 2)
```

### Strict Radius Filtering
Once $d$ is computed for each candidate pharmacy, AYUVA applies a strict cutoff based on the user-selected search radius:
$$\text{Eligible Pharmacies} = \{ P \in \text{Pharmacies} \mid d(P_{\text{coords}}, \text{Patient}_{\text{coords}}) \le r_{\text{selected}} \}$$

Supported radii in the user interface:
- **1.0 km**: Immediate walking neighborhood
- **2.0 km**: Default local cluster
- **3.0 km**: Extended local sector
- **5.0 km**: Intra-suburb driving zone
- **10.0 km**: Regional urban zone

Pharmacies where $d > r_{\text{selected}}$ are **strictly excluded** from results. Results within the radius are sorted strictly by linear proximity:
$$\text{Nearest} \longrightarrow \text{Farthest}$$

---

## 7. MEDICINE SEARCH LOGIC

The **Find Medicine** section operates on multi-dimensional compound filtering rather than generic keyword matching.

```
                           USER SEARCH INPUT
                   (e.g., "Amoxicillin 500mg Capsule")
                                   │
                                   ▼
                   Frontend `parseSearchInput()`
            - Brand Mapping: Dolo -> Paracetamol 650mg
            - Regex Strength Extraction: (\d+mg|iu|ml)
            - Regex Form Extraction: (tablet|capsule|syrup)
                                   │
                                   ▼
                   FastAPI `/inventory/search`
          ┌────────────────────────┴────────────────────────┐
          ▼                                                 ▼
Compound SQL Matching                              Spatial Discovery
- Medicine.name ILIKE query                        - Haversine Filter (<= radius)
- Medicine.strength ILIKE strength                 - Sort: Nearest -> Farthest
- Medicine.form ILIKE form
          │                                                 │
          └────────────────────────┬────────────────────────┘
                                   │
                                   ▼
                     Inventory Ledger Evaluation
                   Total Stock vs. Reserved Stock
                                   │
                                   ▼
                     OSRM Driving Routing Bridge
                   Actual Road KM + Travel Minutes
```

### Search Attributes Evaluated
1. **Medicine Name**: Generic name or brand name (e.g., `Amoxicillin`, `Paracetamol`, `Azithromycin`, `Cetirizine`, `Montelukast`, `Vitamin D3`).
2. **Strength**: Explicit medical dosage (e.g., `500mg`, `650mg`, `10mg`, `60000 IU`, `120mg/5ml`).
3. **Form**: Physical formulation (e.g., `Tablet`, `Capsule`, `Syrup`).
4. **Inventory Matching States**:
   - `Available`: Store is in database, matches compound medicine, and has $(\text{total\_stock} - \text{reserved\_stock}) > 0$. Displays units in stock.
   - `Low Stock`: In-stock units $\le 5$.
   - `Not available in demo inventory`: Store is in database, but available units $= 0$.
   - `Availability requires confirmation`: Pharmacy exists nearby, but is not yet digitally synced with demo inventory. Allows patient to send inquiry.
5. **Sorting Hierarchy**:
   - Primary Sorting: Strict **Haversine Geographic Distance** (Nearest to Farthest).
   - Secondary Road Information: Displays actual driving road distance and travel time calculated via OSRM for top results.

---

## 8. MAP AND LOCATION SYSTEM

The AYUVA map system combines real browser GPS telemetry with interactive Leaflet tiles and turn-by-turn road route visualization.

### Component Implementation (`frontend/src/components/LeafletMap.jsx`)
1. **Device Location Behavior**:
   - On page load, the app requests the browser Geolocation API (`navigator.geolocation.getCurrentPosition`).
   - If granted, the exact GPS latitude/longitude is used as the center point, and reverse-geocoded to a human-readable neighborhood string via OpenStreetMap Nominatim.
   - If denied, the system falls back to default coordinates (`18.9892, 73.1275` — Adai/Panvel, Navi Mumbai).
2. **Demo Location Selector**:
   - Allows instant testing of pre-configured pharmacy clusters without requiring physical relocation:
     - `Current Location`: Real-time device GPS.
     - `Nerul, Navi Mumbai`: Coordinates `(19.0330, 73.0169)` (Sector 19 & Railway Station).
     - `Vashi, Navi Mumbai`: Coordinates `(19.0771, 72.9986)` (Sector 17 & Palm Beach Road).
     - `Kharghar, Navi Mumbai`: Coordinates `(19.0434, 73.0649)` (Sector 12 & Central Park).
   - Custom Pin / Manual Geocoding: Input any Indian city, sector, or pincode; converted to GPS coordinates via Nominatim API.
3. **Dual Map Visualizations**:
   - **Satellite Mode (Default)**: High-resolution Esri World Imagery tiles, showing physical buildings, roads, and landscape.
   - **Standard Mode**: Clean CartoDB Positron vector tiles for high-contrast road reading.
4. **Map Graphic Layers**:
   - **Patient Marker**: Blue circular badge with a pulsing radar beacon (`YOU`).
   - **Radius Circle**: Translucent blue dashed circle indicating the exact boundary of the selected radius ($1\text{--}10\text{ km}$).
   - **Pharmacy Markers**: White rectangular medical badges with blue `+` icons. Selected pharmacy expands with glowing drop shadow.
   - **Road Route Polyline**: When a pharmacy is selected, OSRM road coordinates are rendered as an anti-aliased blue driving route with a soft cyan glow halo (`#BAE0FD` + `#0072D8`).
5. **Linear vs. Road Distance Distinction**:
   - **Straight-line Distance**: Mathematical great-circle distance via Haversine. Used for circular radius eligibility.
   - **Driving Distance**: Actual street network road distance returned by OSRM (`driving-car` profile). Reflects one-way streets, turns, and flyovers.

---

## 9. PHARMACY DATA AND INVENTORY

### Actual Verified Database Entries (`backend/ayuva.db`)
Inspection of the active SQLite database confirms **23 verified pharmacies** cataloged across four primary geographic clusters:

#### Cluster 1: Adai Gaon / New Panvel East, Maharashtra 410206 (Initial Seed Cluster)
- **Jay Bhavani Chemist** (`18.9915° N, 73.1260° E`) — Linked to demo account `pharmacy1@ayuva.demo`.
- **Om Medical Chemist and Druggist** (`18.9878° N, 73.1292° E`) — Linked to demo account `pharmacy2@ayuva.demo`.
- **Swastik Chemist** (`18.9852° N, 73.1315° E`).
- **Matoshree Medical and General Stores** (`18.9825° N, 73.1345° E`).

#### Cluster 2: Nerul, Navi Mumbai (Center: 19.0330° N, 73.0169° E)
- **Wellness Forever Pharmacy** (`19.0345° N, 73.0182° E`) — Sector 19A, Nerul West. Stocks Amoxicillin 500mg, Cetirizine 10mg, Vitamin D3.
- **MedPlus Lenyadri Nerul** (`19.0315° N, 73.0150° E`) — Sector 19, Nerul East. Exclusive stock of Azithromycin 500mg.
- **Zeno Health Pharmacy Nerul** (`19.0360° N, 73.0195° E`) — Sector 20, Near Nerul Railway Station. Stocks Amoxicillin, Metformin.
- **Raj Medicals** (`19.0280° N, 73.0125° E`) — Sector 18, Nerul. Exclusive stock of Montelukast 10mg, Paracetamol 650mg.

#### Cluster 3: Vashi, Navi Mumbai (Center: 19.0771° N, 72.9986° E)
- **Apollo Pharmacy Vashi** (`19.0785° N, 72.9998° E`) — Sector 17, Vashi. Stocks Amoxicillin 500mg, Cetirizine 10mg.
- **Wellness Forever Pharmacy Vashi** (`19.0755° N, 72.9972° E`) — Palm Beach Galleria Mall. Exclusive stock of Azithromycin 500mg.
- **MedPlus Sector 10 Vashi** (`19.0805° N, 73.0015° E`) — Sector 30A / 10. Stocks Amoxicillin, Metformin.
- **Zeno Health Pharmacy Vashi** (`19.0720° N, 72.9940° E`) — Sector 19. Exclusive stock of Montelukast 10mg.

#### Cluster 4: Kharghar, Navi Mumbai (Center: 19.0434° N, 73.0649° E)
- **Zeno Health Pharmacy Kharghar** (`19.0448° N, 73.0662° E`) — Sector 8. Stocks Amoxicillin, Cetirizine.
- **New Orange Chemist & Druggist** (`19.0418° N, 73.0635° E`) — Sector 12. Exclusive stock of Azithromycin 500mg.
- **Global Chemist** (`19.0465° N, 73.0680° E`) — Sector 7. Stocks Amoxicillin, Vitamin D3.
- **Wellness Forever Pharmacy Kharghar** (`19.0385° N, 73.0610° E`) — Sector 1. Exclusive stock of Montelukast 10mg.

#### Dynamically Synced Real Places (OSM Nominatim Live Discovery)
- **Apollo Pharmacy Nerul** (`19.0334° N, 73.0170° E`)
- **Mahalaxmi Medical** (`19.0337° N, 73.0160° E`)
- **Nerul Chemist** (`19.0373° N, 73.0197° E`)
- **Vinod Medical** (`19.0371° N, 73.0206° E`)
- **Dinesh Medical** (`19.0275° N, 73.0162° E`)
- **Himalaya Wellness Pharmacy Vashi** (`19.0715° N, 73.0002° E`)

### Cataloged Medicine Dataset (9 Canonical Formulations)
1. `Paracetamol 500mg Tablet` (Analgesic / Antipyretic)
2. `Paracetamol 650mg Tablet` (Analgesic / Antipyretic)
3. `Paracetamol 120mg/5ml Syrup` (Pediatric Antipyretic)
4. `Cetirizine 10mg Tablet` (Antihistamine)
5. `Vitamin D3 60000 IU Capsule` (Nutritional Supplement)
6. `Amoxicillin 500mg Capsule` (Antibiotic)
7. `Azithromycin 500mg Tablet` (Antibiotic)
8. `Metformin 500mg Tablet` (Antidiabetic)
9. `Montelukast 10mg Tablet` (Respiratory / Antiallergic)

> **Integrity Note**: All pharmacy inventories in the prototype are **simulated demo inventories** created for evaluation purposes. The system does not falsely claim real-time electronic data interchange (EDI) synchronization with live commercial retail cash registers.

---

## 10. PATIENT EXPERIENCE

The patient user interface is optimized for rapid decision-making under stress.

```
PATIENT DASHBOARD SATELLITE
┌─────────────────────────────────────────────────────────────┐
│  Good Morning, Rahul Sharma 👋                              │
│  [Refill Soon: Paracetamol 500mg (3 days left)] -> [FIND]   │
└─────────────────────────────────────────────────────────────┘
  │
  ├── 1. Find Medicines Nearby (/find-medicines)
  │      • Real GPS / Demo Cluster Selector
  │      • Compound Search & Autocomplete
  │      • 1 km / 2 km / 3 km / 5 km / 10 km Radius Control
  │      • Satellite Leaflet Map with Turn-by-Turn Route
  │      • 1-Click [ Request Availability ]
  │      • 1-Click [ Reserve for 15 Minutes ]
  │
  ├── 2. My Medicines (/patient/medicines)
  │      • Active chronic medicine cards
  │      • Daily dosage calculation & days remaining
  │      • Intake logging: [ TAKEN ] / [ MISSED ]
  │      • Intake History timeline
  │
  └── 3. Prescriptions (/patient/prescriptions)
         • Digital prescription repository
         • Upload new multi-item prescription
         • Multi-Medicine Prescription Fulfillment Engine
         • Pharmacy Match % calculation (100% complete matches)
```

### Screen-by-Screen Breakdown
1. **Patient Dashboard (`/patient/dashboard`)**:
   - Real-time greeting and dosage counter.
   - Refill Alert Banner: triggered whenever any tracked medicine has $\le 5.0$ days of supply remaining. Contains a direct `[ Find Nearby Pharmacies ]` button that auto-populates the medicine finder.
   - 4 Pastel KPI Cards: Today's scheduled doses, taken doses, active prescriptions, pending intake.
   - Today's Dosage Schedule: Chronological list of pills due with `[ Mark as Taken ]` buttons.
   - Recharts Visualizations: Weekly intake compliance bar chart and medicine distribution donut.
2. **Medicine Finder Page (`/find-medicines`)**:
   - Location Bar: Active address, radius pill, GPS detect button, and demo cluster dropdown.
   - Search Header: Unified input field with instant catalog suggestions and quick-search pills for demo medicines.
   - Pharmacy Cards List: Clean cards showing straight-line Haversine distance, OSRM driving distance and travel time, stock availability badges, and inquiry buttons.
   - Interactive Satellite Map: Live synchronized map highlighting selected store and drawing road routes.
3. **My Medicines Page (`/patient/medicines`)**:
   - Inventory tracking: Dosage, frequency, total units remaining, calculated days remaining.
   - Logging modal: Decrements physical quantity when marked `TAKEN`.
4. **Prescriptions Page (`/patient/prescriptions`)**:
   - Prescriptions vault holding digital prescription records.
   - `[ Find All Medicines ]` trigger: executes multi-item matching across all cluster pharmacies, highlighting stores that can fill $100\%$ of the prescription in a single trip.

---

## 11. PHARMACY MANAGER EXPERIENCE

The pharmacy workspace is an operations cockpit designed to give pharmacists digital visibility and customer acquisition tools.

### 10 Dedicated Navigation Modules (`/pharmacy/dashboard`)
1. **Dashboard**:
   - 5 Pastel Metric Cards: Total Medicines cataloged, Available Stock units, Low Stock count ($\le 10$), Expiring Soon count ($\le 90$ days), Pending Requests.
   - Quick Action bar: Manage Inventory, Add Medicine, Patient Requests, Record Sale.
   - Charts: Inventory Distribution Donut + 7-day Sales Overview Bar Chart.
2. **Inventory Management**:
   - Full tabular stock ledger: Medicine, Formulation, Batch Number, Total Units, Reserved Units, Available Units, Expiry Date, Status.
   - Modal to add new medicines or adjust stock quantities.
3. **Medicine Requests**:
   - Live incoming patient requests.
   - Pharmacist actions: `[ Confirm Available ]` (moves status to `CONFIRMED`) or `[ Decline ]` (moves status to `NOT_AVAILABLE`).
4. **Reservations**:
   - Monitors active 15-minute customer holds.
   - Shows live countdown timer, patient name, reserved item, and status (`ACTIVE`, `EXPIRED`, `COLLECTED`).
5. **Sales Ledger**:
   - Point-of-sale recording interface. Decrements physical stock and updates sales history.
6. **Demand Forecasting (`analytics`)**:
   - Recharts 30-day historical unit sales curve vs. Moving Average trend line.
   - Forecast metric: $\text{Predicted Daily Demand} = \frac{\sum \text{Recent Sales}}{N}$.
7. **Stock Analytics (`stock-analytics`)**:
   - **Stock Coverage**: Days of inventory remaining ($\frac{\text{Available Stock}}{\text{Daily Demand}}$), labeled as `Healthy` ($>14\text{d}$), `Moderate` ($7\text{--}14\text{d}$), or `Low` ($<7\text{d}$).
   - **Reorder Point (ROP) Calculator**: Deterministic formula evaluated as $(\text{Daily Demand} \times \text{Lead Time}) + \text{Safety Stock}$.
   - Interactive parameter controls: Supplier Lead Time slider (1–14 days) and Safety Stock buffer (5–50 units).
   - Automated status alert: `⚠ Reorder Recommended` if available units $\le \text{ROP}$.
8. **Expiry Management**:
   - Batches color-coded by urgency: `Critical` ($<30\text{ days}$), `Warning` ($<90\text{ days}$), and `Healthy`.
9. **Pharmacy Profile**:
   - Store name, address, verified badge, GPS coordinates, contact phone.
10. **Settings**:
    - Notification preferences and default stock buffer thresholds.

---

## 12. WHY PHARMACIES WOULD PARTICIPATE

A common investor question for healthcare platforms is: *"Why would busy retail pharmacists bother using AYUVA?"*

AYUVA provides a **direct commercial win-win model**:

```
THE PHARMACY VALUE CYCLE

             Retail Pharmacy Shares Inventory
                           │
                           ▼
               Instant Digital Visibility
          (Discovered by nearby mobile patients)
                           │
                           ▼
             Walk-In Patient Request / Hold
            (Customer guaranteed before trip)
                           │
                           ▼
          Converted Revenue & Footfall Captured
           (Upsell of OTC goods, supplements)
                           │
                           ▼
          Aggregated Search & Demand Intelligence
     (Pharmacy learns what local patients need & search)
                           │
                           ▼
             Optimized Working Capital & Reorders
                (Less dead stock, zero stockouts)
```

### Commercial Incentives for Pharmacies
1. **Zero-Customer-Acquisition Cost**: Retail chemists spend nothing on marketing. AYUVA routes high-intent, paying customers directly to their store counter.
2. **Defending Against E-Commerce Monopolies**: Enables local chemists to compete directly with dark-store apps by leveraging their biggest advantage: **proximity and instant availability**.
3. **No Delivery Fleet Burden**: The pharmacy does **not** need to hire delivery drivers, pay aggregator commissions (which can reach 20–30%), or manage couriers. The patient picks up in person.
4. **Demand Intelligence from Search Signals**: For the first time, independent pharmacists can see what local patients are searching for even when out of stock, allowing them to order high-demand drugs before their competitors.
5. **Working Capital Optimization**: Through automated Reorder Point (ROP) and Stock Coverage metrics, pharmacists eliminate capital trapped in expired dead stock.

---

## 13. WHAT MAKES AYUVA DIFFERENT

### Conceptual Architecture Comparison

```
CONVENTIONAL MEDICINE DELIVERY PLATFORM:
[Patient] ──> [App Central Server] ──> [Aggregator Dark Store] ──> [Delivery Rider] ──> [Doorstep]
* Breaks down if dark store lacks specialized prescription items.
* Non-viable outside high-density metropolitan delivery zones.
* High delivery fees and aggregator markups.

AYUVA CONNECTED AVAILABILITY PLATFORM:
[Patient] ──> [Discover Nearby Chemists] ──> [Verify / 15-min Hold] ──> [Walk-in Pickup]
* Capital-efficient: Utilizes existing neighborhood retail pharmacy inventory.
* Viable in any town, suburb, semi-urban, or rural area.
* Direct patient-to-chemist relationship.
```

### Precise Differentiation Statements
- **AYUVA is an availability discovery engine, not a courier service**: AYUVA focuses on solving the agonizing uncertainty of whether a medicine is available nearby.
- **Hyperlocal without dark stores**: AYUVA does not own inventory. It unlocks the collective inventory of thousands of licensed neighborhood pharmacies.
- **Resilient in non-metro geographies**: While quick delivery platforms require dense urban clusters to justify delivery riders, AYUVA's discovery model is effective anywhere two pharmacies and a patient exist.
- **Zero competition with local businesses**: AYUVA is an enabler for independent chemists, not an existential competitor.

---

## 14. EXPANDABILITY AND MARKET POTENTIAL

### Scalability Strategy (Asset-Light Model)
Because AYUVA does not purchase inventory, lease dark warehouses, or subsidize courier fleets, its unit economics scale with extraordinary capital efficiency:

```
TIER 1 METROS (Bengaluru, Mumbai, Delhi)
High pharmacy density -> Instant prescription fulfillment & walk-in holds

TIER 2 & TIER 3 CITIES (Lucknow, Indore, Nagpur, Coimbatore)
Delivery apps have limited reach -> AYUVA becomes the primary medicine finder

SUBURBAN & SEMI-URBAN TALUKAS
Chemists are spaced 1-3 km apart -> AYUVA prevents wasted multi-village travel

RURAL & DISTRICT HEALTHCARE
Crucial life-saving drugs -> Enables clinics to identify regional stock availability
```

### Roadmap for Enterprise Expansion
1. **POS / Pharmacy ERP Integration**: Plug-ins for popular Indian pharmacy ERPs (Marg, MedSys, Busy) to synchronize physical stock automatically without manual data entry.
2. **Doctor & Hospital E-Prescription Integration**: Hospital discharge software sends digital prescriptions directly into AYUVA to guide patients to stocking pharmacies before they leave the hospital premises.
3. **Public Health Outbreak Tracking**: Aggregated search trends (e.g., sudden spikes in Paracetamol or Azithromycin queries in a specific pin code) can serve as an early-warning signal for epidemiological monitoring.

---

## 15. COMPLETE USER JOURNEY

A realistic walkthrough of the end-to-end user journey:

1. **Need Identification**: Rahul Sharma has an elderly father needing Amoxicillin 500mg capsules following a dental procedure. Alternatively, his chronic prescription tracker indicates only 2 days of Paracetamol remaining.
2. **Search Initiation**: Rahul opens AYUVA. The app acquires his live GPS coordinates (`18.9892° N, 73.1275° E`) or he selects the `Nerul, Navi Mumbai` demo cluster.
3. **Compound Entry**: He types `"Amoxicillin"`. The autocomplete suggests `Amoxicillin 500mg Capsule (Antibiotic)`.
4. **Proximity Math**: AYUVA's backend computes the Haversine great-circle distance to all registered pharmacies in the region.
5. **Radius Filtering**: Rahul selects a `2.0 km` radius. Stores beyond 2 km are filtered out.
6. **Inventory Evaluation**: The system checks the real-time stock ledger. **Wellness Forever Pharmacy** has 32 units available. Nearby **MedPlus** has 0 units (Azithromycin in stock instead).
7. **Route & Map Inspection**: Rahul clicks on Wellness Forever. The interactive Leaflet satellite map draws the exact blue road driving route via OSRM: `1.0 km by road, ~2.5 minutes driving time`.
8. **Availability Request**: Rahul clicks `[ Request Availability ]`. The request is logged in the backend with status `PENDING`.
9. **Pharmacist Confirmation**: The pharmacist at Wellness Forever sees the incoming inquiry on their portal and clicks `[ Confirm Available ]`. Rahul's UI immediately updates to `✓ CONFIRMED`.
10. **15-Minute Temporary Hold**: Rahul clicks `[ Reserve for 15 Minutes ]`. The backend stock ledger immediately locks the units into `reserved_stock`, protecting it from other walk-in customers. A 15-minute countdown begins.
11. **Walk-In Store Collection**: Rahul drives to the pharmacy, shows the reservation code on his screen, completes the purchase, and collects the medicine.
12. **Demand Feedback Loop**: The transaction is recorded in the pharmacy's sales ledger. The demand forecasting engine updates its moving average, and local demand signals are logged.

---

## 16. COMPLETE DATA FLOW

```
[PATIENT CLIENT (React)]
       │
       │  1. HTTP GET /inventory/search?query=Amoxicillin&strength=500mg&form=Capsule&user_lat=19.033&user_lon=73.016&radius=2.0
       ▼
[FASTAPI CONTROLLER (`inventory.py`)]
       │
       │  2. Release expired reservations: release_expired_reservations(db)
       │  3. Query Medicine table: match compound parameters (Name + Strength + Form)
       │  4. Execute sync_or_get_pharmacies(db, lat, lon, radius)
       ▼
[SPATIAL / PLACES ENGINE (`places_service.py` & `routing.py`)]
       │
       │  5. Retrieve candidate pharmacies from DB + live Nominatim bounding box
       │  6. Execute haversine_distance(user_lat, user_lon, pharm_lat, pharm_lon)
       │  7. Filter strictly: keep only stores where distance_km <= radius
       │  8. Sort results: ascending distance_km
       ▼
[OSRM DRIVING ENGINE (`routing.py`)]
       │
       │  9. Query https://router.project-osrm.org/route/v1/driving/{lon1},{lat1};{lon2},{lat2}
       │ 10. Extract road_distance_km, travel_time_mins, and GeoJSON route_geometry polyline
       ▼
[DATABASE LEDGER (`backend/app/models.py`)]
       │
       │ 11. Read Inventory record: available_stock = max(0, total_stock - reserved_stock)
       ▼
[FASTAPI RESPONSE]
       │
       │ 12. Return JSON PharmacySearchResult payload
       ▼
[PATIENT CLIENT (React UI)]
       │
       │ 13. Renders Pharmacy Cards + Leaflet Satellite Polyline Map
       ▼
[PATIENT ACTION: POST /availability-requests]
       │
       │ 14. Creates AvailabilityRequest (status: PENDING)
       ▼
[PHARMACY DASHBOARD ACTION: PUT /availability-requests/{id}/confirm]
       │
       │ 15. Updates status to CONFIRMED
       ▼
[PATIENT ACTION: POST /reservations?request_id={id}]
       │
       │ 16. Locks stock: inv.reserved_stock += quantity
       │ 17. Sets expires_at = now + 15 minutes (status: ACTIVE)
       ▼
[COMPLETION / EXPIRATION]
       │
       │ 18. Customer picks up OR lazy release unlocks stock after 15 minutes
```

---

## 17. CURRENT LIMITATIONS

In alignment with technical honesty, the current prototype has the following operational boundaries:

1. **Controlled Demo Inventory**: While real physical pharmacies can be dynamically discovered via OpenStreetMap anywhere in India, the associated inventory levels in the prototype are **simulated demo records**. Live production requires commercial ERP integration.
2. **Geographic Focus Clusters**: Pre-configured testing data is concentrated in Navi Mumbai (Adai/Panvel, Nerul, Vashi, Kharghar) and Bengaluru East. Outside these areas, the system relies on dynamic OpenStreetMap discovery and automated demo inventory seeding.
3. **Public OSRM Rate Limits**: Turn-by-turn road routes are generated using the public Project-OSRM demo server. If the public OSRM server experiences high traffic, the backend gracefully falls back to a calibrated road factor ($1.32\times \text{Haversine}$) and realistic urban driving speeds ($22\text{ km/h}$).
4. **Lazy Reservation Expiry**: Expired 15-minute reservations are evaluated and released whenever an API endpoint is hit (`release_expired_reservations`), rather than running a standalone Celery Beat or Redis worker thread. This keeps local prototype deployment lightweight and dependency-free.
5. **Manual Pharmacist Confirmation**: The prototype relies on manual clicking of `[ Confirm Available ]` by the pharmacy manager persona to demonstrate bidirectional communication.

---

## 18. PRESENTATION / PPT CONTEXT — AYUVA STORY

This section provides the exact narrative arc, slide concepts, and talking points for pitch decks, hackathon evaluations, or prototype walkthrough presentations.

```
================================================================================
SLIDE 1: THE PROBLEM — THE MEDICINE DISCOVERY CRISIS
================================================================================
Headline: When Every Minute Matters, Patients Are Left Guessing.
Visual: A split graphic showing a patient driving at night between closed/out-of-stock
        chemists vs. delivery apps showing "Out of Stock" or "Delivery in 2 days".
Key Story:
- A patient urgently needs a prescribed antibiotic or inhaler.
- They do not know which nearby pharmacy has it in stock right now.
- They waste critical hours calling shops or driving from store to store in distress.
- Delivery platforms do not solve this: dark stores stock FMCG items, not complex
  prescriptions, and are absent in suburban, semi-urban, and rural areas.
Core Takeaway: Healthcare has a Medicine Availability Discovery Problem.

================================================================================
SLIDE 2: OUR SOLUTION — AYUVA
================================================================================
Headline: Instant Local Medicine Discovery & Guaranteed Availability.
Visual: Clean connected diagram showing:
        Patient Search -> Proximity Math -> Verified Stock -> 15-min Hold -> Pickup.
Key Story:
- AYUVA connects patients directly with the inventory of neighborhood pharmacies.
- Search by compound or brand.
- Real-time stock status before leaving home.
- Temporary 15-minute hold guarantees medicine is waiting at the counter.
- Pharmacies gain walk-in customer footfall and demand intelligence without delivery costs.
Core Takeaway: Decentralized inventory visibility beats centralized delivery.

================================================================================
SLIDE 3: PROTOTYPE WORKFLOW — HOW IT WORKS
================================================================================
Headline: 4 Steps from Prescription to Counter Pickup.
Visual: 4 sequential numbered cards:
        1. Search & Compound Match (Brand / Generic / Strength / Form)
        2. Proximity & Radius (Haversine distance + OSRM turn-by-turn road route)
        3. Stock Verification & 15-min Reservation Hold
        4. In-Person Counter Pickup + Pharmacist Demand Insight
Key Story:
- Keeps the presentation clean and visual. Shows the complete closed loop.

================================================================================
SLIDE 4: TECHNICAL APPROACH & CREDIBILITY
================================================================================
Headline: Transparent Mathematics & Full-Stack Rigor.
Visual: Clean code/math callout showing:
        - Haversine Formula: d = 2R · atan2(√a, √(1-a))
        - Compound Medicine Uniqueness (Name + Strength + Form)
        - OSRM Road Geometry Polyline Bridge
        - Reserved Stock Ledger Equation: Available = Total - Reserved
        - Moving Average Demand Forecasting & Reorder Point (ROP) Formula
Key Story:
- No hand-waving or fake AI claims.
- Built on proven spatial mathematics, verified algorithms, and robust REST APIs.

================================================================================
SLIDE 5: WHO BENEFITS & MARKET POTENTIAL
================================================================================
Headline: A Win-Win Ecosystem Across All Geographies.
Visual: Three stakeholder pillars:
        1. Patients: Zero wasted travel, verified stock, peace of mind.
        2. Pharmacies: Converted walk-in customers, zero delivery overhead, demand insights.
        3. Healthcare Ecosystem: Functional in Tier-1, Tier-2, suburban, and rural areas
           where quick-delivery networks will never be commercially viable.
Key Story:
- Asset-light and scalable: leverages millions of dollars of existing pharmacy inventory.

================================================================================
SLIDE 6: WHAT MAKES US DIFFERENT
================================================================================
Headline: Why Delivery Platforms Can't Solve This.
Visual: Direct comparison table:
        "Conventional Delivery" (Dark stores, courier delay, high capital, metro-only)
        vs.
        "AYUVA" (Existing neighborhood inventory, instant walk-in pickup, all geographies).
Key Story:
- AYUVA is not fighting local pharmacies; it is empowering them.
- Scales by onboarding existing retail chemists, not building warehouses.
```

---

## 19. GENERATED VISUAL / IMAGE CONTEXT

When creating slide graphics, prototypes, video titles, or conceptual diagrams for AYUVA, maintain the following visual branding standards:

1. **Color Palette**:
   - **Primary Brand Blue**: `#0072D8` (Conveys clinical authority, medical precision, trust).
   - **Clean White Canvas**: `#FFFFFF` / Soft SaaS Gray `#F8FAFC`.
   - **Dark Slate Text**: `#1E293B` (Crisp readability, no washed-out grays).
   - **Pastel Accents**: Pale Green (`#2E7D32`), Soft Aqua (`#00838F`), Muted Peach (`#D84315`), Soft Lavender (`#512DA8`).
2. **Visual Metaphors**:
   - **The Radar / Ripple**: Concentric radius circles expanding from the patient marker, showing active proximity scanning.
   - **The Connected Plus**: Medical cross icon (`+`) inside a rounded white badge on a satellite map, representing a connected neighborhood pharmacy.
   - **The Road Ribbon**: Glowing cyan/blue polyline following real street curves, illustrating that AYUVA guides you on actual roads, not through buildings.
   - **The Closed Padlock**: Symbolizing the 15-minute temporary inventory hold that guarantees stock upon arrival.
3. **Composition Philosophy**:
   - High contrast, minimalist layouts.
   - Zero decorative clutter. Every visual element must explain a specific functional step: Location, Radius, Availability, Reservation, or Pickup.

---

## 20. PROTOTYPE VIDEO CONTEXT

This context is prepared specifically for a demonstration video or voiceover walkthrough based on the live working prototype:

### Video Scene-by-Scene Context Guide
- **Scene 1: The Frustration of Unavailable Medicines**
  - *Context to show*: Patient Dashboard showing a refill alert: *"Refill Soon: Paracetamol 500mg supply running low (3 days left)"*.
  - *Core message*: Patients typically do not know which nearby pharmacy has their medicine in stock, leading to wasted travel and anxiety.
- **Scene 2: Instant Nearby Search**
  - *Context to show*: Clicking `[ Find Medicine Nearby ]`. Transition to the `/find-medicines` page with pre-filled compound parameters (`Paracetamol 500mg Tablet`).
  - *Core message*: AYUVA identifies the exact compound formulation and checks pharmacies within the user's selected radius.
- **Scene 3: Spatial Filtering & Satellite Map**
  - *Context to show*: Adjusting radius from 2 km to 3 km. The Leaflet satellite map updating in real-time. Selecting **Jay Bhavani Chemist** / **Wellness Forever**.
  - *Core message*: Haversine linear filtering determines eligibility, while OSRM generates the true driving distance and turn-by-turn road route.
- **Scene 4: Availability Request & Instant Confirmation**
  - *Context to show*: Clicking `[ Request Availability ]` (moves to `PENDING`). Switch to the Pharmacy Manager portal using the Demo Switcher. The pharmacist sees the request under *Incoming Requests* and clicks `[ Confirm Available ]`.
  - *Core message*: Instant digital connection between the patient's device and the store counter.
- **Scene 5: 15-Minute Reservation Hold**
  - *Context to show*: Switching back to Patient Rahul. Status is `CONFIRMED`. Clicking `[ Reserve for 15 Minutes ]`. The stock is locked, visible stock drops in the ledger, and the countdown timer begins.
  - *Core message*: Guaranteed availability before the patient steps out the door.
- **Scene 6: Pharmacy Intelligence & Demand Forecasting**
  - *Context to show*: Pharmacy Dashboard analytics tab. Recharts line chart showing 30-day moving average demand forecasting and the Reorder Point calculator.
  - *Core message*: Pharmacies gain footfall, revenue, and predictive demand insights to eliminate stockouts.

---

## 21. ONE-PAGE AYUVA TRUTH SUMMARY

```
====================================================================================================
                                   AYUVA ONE-PAGE TRUTH SUMMARY
====================================================================================================

1. THE CORE PROBLEM:
   Patients needing urgent or chronic prescription medicines face an agonizing information void:
   they do not know which physical pharmacy nearby has the medicine in stock right now. Calling
   chemists is unreliable; driving from shop to shop wastes precious time; and delivery dark stores
   lack specialized prescription formulations and do not exist in suburban or rural towns.

2. THE AYUVA SOLUTION:
   AYUVA is a decentralized medicine discovery and access platform. It networks existing licensed
   neighborhood pharmacies, indexes their inventory, enables location-aware availability search,
   provides turn-by-turn road routes, and allows patients to lock in a 15-minute temporary reservation
   for walk-in pickup.

3. THE CORE WORKFLOW:
   Patient Needs Medicine -> Compound Input (Name + Strength + Form) -> Live GPS Acquisition ->
   Haversine Distance Calculation -> Radius Filtering (1-10 km) -> Stock Ledger Evaluation ->
   Results Display -> OSRM Turn-by-Turn Road Route -> Availability Request -> Pharmacist Confirmation ->
   15-Minute Temporary Hold -> Walk-in Store Pickup -> Pharmacy Demand Intelligence Feedback.

4. TECHNICAL ARCHITECTURE:
   - Frontend: React 18, Vite, React Router v6, Tailwind CSS (Custom Blue & Pastel SaaS Design System).
   - Maps: Leaflet.js with Esri Satellite Imagery + CartoDB Positron, OSRM Road Routing API.
   - Backend: Python 3.13, FastAPI, Uvicorn, SQLAlchemy 2.0 ORM, PyJWT, Passlib (Bcrypt).
   - Database: PostgreSQL (production) with automatic local SQLite fallback (ayuva.db).
   - Algorithms: Haversine Great-Circle Proximity, Moving Average Demand Forecasting, Reorder Point (ROP).

5. KEY DISTINCTION FROM DELIVERY APPS:
   AYUVA is NOT a courier or 10-minute delivery app. It is an availability discovery engine. It
   does not build dark stores or hire delivery drivers. It unlocks already existing neighborhood
   pharmacies, making it viable in Tier-1, Tier-2, suburban, semi-urban, and rural areas alike.

6. MUTUAL VALUE (WIN-WIN):
   - Patients: Peace of mind, verified availability, guaranteed reservation, zero wasted travel.
   - Pharmacies: Free digital visibility, walk-in customer footfall, zero delivery overhead, and
     predictive demand insights to eliminate stockouts and dead inventory.

7. CURRENT PROTOTYPE STATUS:
   Full-stack working prototype with verified Navi Mumbai (Adai/Panvel, Nerul, Vashi, Kharghar)
   demo clusters, live OpenStreetMap dynamic discovery around any real GPS coordinates, working
   15-minute reservation ledger with automatic expiry release, multi-medicine prescription match engine,
   and pharmacy demand forecasting dashboards.

====================================================================================================
```
