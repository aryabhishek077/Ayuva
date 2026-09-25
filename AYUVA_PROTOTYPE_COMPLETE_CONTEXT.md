# AYUVA: COMPLETE PROTOTYPE INTERACTION & PRESENTATION CONTEXT

> **Document Classification**: Authoritative Prototype Source of Truth  
> **Target Audience**: Prototype Video Scriptwriters, Pitch Deck Presenters, Voiceover Narrators, Technical Evaluators  
> **Source Verification**: Derived directly from the active code in `frontend/src/` and `backend/app/`  
> **Core Concept**: Medicine Availability Discovery & Local Pharmacy Inventory Connectivity  

---

## 1. PROJECT TRUTH SUMMARY

### What AYUVA Is
**AYUVA** is an availability discovery and inventory connectivity platform bridging patients who need urgent or chronic medicines with neighborhood retail pharmacies that actually stock them.

### What AYUVA Is NOT
**AYUVA IS NOT A FAST MEDICINE DELIVERY PLATFORM.** It does not maintain dark-store warehouses, dispatch scooter delivery couriers, or promise 10-minute doorstep parcel drop-offs.

### The Question AYUVA Answers
* **Conventional Delivery Apps Answer**: *"How fast can we courier an FMCG package to your home?"*
* **AYUVA Answers**: *"WHERE CAN I FIND THE EXACT PRESCRIPTION MEDICINE I NEED RIGHT NOW BEFORE I TRAVEL UNNECESSARILY?"*

### The Problem in Reality
When patients need an urgent prescription medicine (e.g., Amoxicillin 500mg, Azithromycin 500mg, Montelukast 10mg, or Pediatric Syrup):
1. Quick-commerce delivery dark stores do not stock specialized prescription drugs and do not operate in suburban, semi-urban, or rural pin codes.
2. Standard e-pharmacy couriers take 24–72 hours—unusable for acute conditions.
3. Patients waste time making unanswered phone calls or traveling from chemist to chemist in distress.
4. Neighborhood pharmacies have deep inventory on their shelves, but are digitally invisible to nearby patients.

### The AYUVA Solution
AYUVA allows patients to search by medicine compound (name, strength, form), computes strict mathematical proximity using the **Haversine formula**, visualizes driving routes on interactive satellite maps, lets patients request a **15-minute temporary inventory hold**, and enables a guaranteed walk-in store pickup.

---

## 2. COMPLETE SCREEN MAP

The application consists of the following real routes defined in `frontend/src/App.jsx` and navigated via `DashboardLayout.jsx` and `Navbar.jsx`:

| URL Route | Screen / Page Component | Primary Persona Access | Layout Wrapper |
|---|---|---|---|
| `/` | `LandingPage.jsx` | Public / Guest (Redirects logged-in users to role dashboard) | `PublicLayout` |
| `/auth` | `AuthPage.jsx` (`?tab=login` or `?tab=register`) | Public / Guest | `PublicLayout` |
| `/find-medicines` | `MedicineFinderPage.jsx` | Patient & Guest (Blocked for `pharmacy` role) | `DashboardLayout` |
| `/patient/dashboard` | `PatientDashboard.jsx` | Patient (Role: `patient`, `admin`) | `DashboardLayout` |
| `/patient/medicines` | `MyMedicinesPage.jsx` | Patient (Role: `patient`, `admin`) | `DashboardLayout` |
| `/patient/prescriptions` | `PrescriptionsPage.jsx` | Patient (Role: `patient`, `admin`) | `DashboardLayout` |
| `/pharmacy/dashboard` | `PharmacyDashboard.jsx` (10 Internal Tab Modules) | Pharmacy Manager (Role: `pharmacy`, `admin`) | `DashboardLayout` |
| `/admin/dashboard` | `AdminDashboard.jsx` | Platform Administrator (Role: `admin`) | `DashboardLayout` |

### Pharmacy Dashboard Internal Sub-Modules (`tab` URL parameter)
1. `tab=dashboard`: Overview Cockpit (5 KPI cards, inventory donut, sales bar chart, recent requests, reorder alerts).
2. `tab=inventory`: Stock Ledger Table (batch, expiry, total, reserved, available, status tags, add stock modal).
3. `tab=requests`: Patient Medicine Requests (filtered by ALL, PENDING, CONFIRMED, RESERVED, NOT_AVAILABLE).
4. `tab=reservations`: 15-Minute Temporary Reservations (live countdown timers, reservation codes, status).
5. `tab=sales`: Point-of-Sale Transaction Ledger (record sale modal, history).
6. `tab=analytics`: Demand Forecasting (Recharts 30-day Moving Average curve vs. daily sales).
7. `tab=stock-analytics`: Stock Coverage Days ($\text{Stock} / \text{Daily Demand}$) and Reorder Point (ROP) Calculator.
8. `tab=expiry`: Batch Expiry Management (Critical $<30\text{d}$, Warning $<90\text{d}$, Healthy).
9. `tab=profile`: Store profile, verified badge, coordinates, and contact details.
10. `tab=settings`: Lead time defaults, buffer safety stock thresholds, and auto-confirm settings.

---

## 3. PATIENT NAVIGATION MAP

```
LANDING PAGE (/)
    │
    ├── [Get Started] ──> AUTH PAGE (/auth?tab=register)
    ├── [Find Medicine Nearby] ──> MEDICINE FINDER (/find-medicines)
    └── [1-Click Launchpad: Patient] ──> PATIENT DASHBOARD (/patient/dashboard)
            │
            ├── SIDEBAR / TOPBAR NAVIGATION:
            │     ├── "Dashboard" ────────────> /patient/dashboard
            │     ├── "My Medicines" ─────────> /patient/medicines
            │     ├── "Prescriptions" ────────> /patient/prescriptions
            │     └── "Find Medicine" ────────> /find-medicines
            │
            ├── ON PATIENT DASHBOARD:
            │     ├── [Refill Banner: Find Nearby] ──> /find-medicines (pre-fills query & strength)
            │     ├── [Today's Schedule: Mark Taken] ─> Decrements local medicine count
            │     └── In-App Reminder Modal ──────────> Quick [Mark Taken] / [Skip Dose]
            │
            ├── ON MEDICINE FINDER (/find-medicines):
            │     ├── Location Controls: Device GPS / Demo Cluster Selector (Nerul, Vashi, Kharghar)
            │     ├── Search Input: Brand/Generic Autocomplete + Strength + Form dropdowns
            │     ├── Radius Selector: 1 km / 2 km / 3 km / 5 km / 10 km
            │     ├── Pharmacy Card: [Get Directions] ─> Draws OSRM road polyline on Satellite Map
            │     ├── Pharmacy Card: [Request Availability] ─> Sends PENDING request to pharmacy
            │     └── Pharmacy Card: [Reserve for 15 Minutes] ─> Locks stock, starts 15-min countdown
            │
            └── ON PRESCRIPTIONS (/patient/prescriptions):
                  ├── [Upload / Add Prescription] ──> Opens modal with multi-medicine item rows
                  └── [Find All Medicines] ─────────> Triggers Multi-Medicine Prescription Match
```

---

## 4. PHARMACY NAVIGATION MAP

```
PHARMACY LOGIN (/auth?tab=login) OR 1-CLICK LAUNCHPAD
    │
    ▼
PHARMACY MANAGER PORTAL (/pharmacy/dashboard)
    │
    ├── TOP HEADER QUICK ACTIONS:
    │     ├── [Manage Inventory] ──────> Switches to `tab=inventory`
    │     ├── [Add Medicine] ──────────> Opens "Add Medicine to Inventory" Modal
    │     ├── [Patient Requests] ──────> Switches to `tab=requests`
    │     └── [Record Sale] ───────────> Opens "Record Medicine Sale" Modal
    │
    ├── 5 KPI PASTEL METRIC CARDS (Clickable):
    │     ├── [Total Medicines] ───────> Switches to `tab=inventory`
    │     ├── [Available Stock] ───────> Switches to `tab=inventory`
    │     ├── [Low Stock] ─────────────> Switches to `tab=inventory`
    │     ├── [Expiring Soon] ─────────> Switches to `tab=expiry`
    │     └── [Pending Requests] ──────> Switches to `tab=requests`
    │
    ├── SIDEBAR / TAB MODULE NAVIGATION:
    │     ├── "Dashboard" ─────────────> tab=dashboard
    │     ├── "Inventory" ─────────────> tab=inventory
    │     ├── "Medicine Requests" ─────> tab=requests (shows live badge of pending items)
    │     ├── "Reservations" ──────────> tab=reservations (shows active 15-min holds)
    │     ├── "Sales" ─────────────────> tab=sales
    │     ├── "Demand Forecast" ───────> tab=analytics (Moving Average Line Chart)
    │     ├── "Stock Analytics" ───────> tab=stock-analytics (Coverage Days & ROP Calculator)
    │     ├── "Expiry Management" ─────> tab=expiry
    │     ├── "Pharmacy Profile" ──────> tab=profile
    │     └── "Settings" ──────────────> tab=settings
    │
    └── WORKSPACE ACTIONS WITHIN TABS:
          ├── On Requests Tab: [Confirm Available] ─> Status becomes CONFIRMED
          ├── On Requests Tab: [Decline] ───────────> Status becomes NOT_AVAILABLE
          ├── On Stock Analytics: Adjust Lead Time & Safety Stock sliders -> Recalculates ROP
          └── On Add Stock Modal: Submits new units -> Increases available stock immediately
```

---

## 5. EVERY IMPORTANT BUTTON AND ITS ACTION

The following structured catalog represents the exact, verified behavior of every button in the codebase:

### Screen: Landing Page (`/`)
**Purpose**: Introduction, value proposition explanation, and evaluator 1-click launchpad.

#### 1. Patient Persona Button
* **Location**: Top horizontal Launchpad Strip, leftmost button (`👤 Patient (Rahul)`).
* **Action**: User clicks the button.
* **Result**: Authenticates in memory/localStorage as `patient@ayuva.demo` (Rahul Sharma).
* **Next Screen**: Navigates to `/patient/dashboard`.

#### 2. Pharmacy 1 Persona Button
* **Location**: Top horizontal Launchpad Strip, second button (`🏥 Pharmacy 1`).
* **Action**: User clicks the button.
* **Result**: Authenticates as `pharmacy1@ayuva.demo` (Jay Bhavani Chemist).
* **Next Screen**: Navigates to `/pharmacy/dashboard`.

#### 3. Pharmacy 2 Persona Button
* **Location**: Top horizontal Launchpad Strip, third button (`🏪 Pharmacy 2`).
* **Action**: User clicks the button.
* **Result**: Authenticates as `pharmacy2@ayuva.demo` (Om Medical Chemist).
* **Next Screen**: Navigates to `/pharmacy/dashboard`.

#### 4. Admin Persona Button
* **Location**: Top horizontal Launchpad Strip, fourth button (`🛡️ Admin`).
* **Action**: User clicks the button.
* **Result**: Authenticates as `admin@ayuva.demo` (Ayuva Platform Administrator).
* **Next Screen**: Navigates to `/admin/dashboard`.

#### 5. Get Started Button
* **Location**: Center hero section, primary blue rounded button with arrow.
* **Action**: User clicks the button.
* **Result**: Directs to the registration tab.
* **Next Screen**: Navigates to `/auth?tab=register`.

#### 6. Find Medicine Nearby Button
* **Location**: Center hero section, secondary white rounded button with map pin icon.
* **Action**: User clicks the button.
* **Result**: Directs to the standalone medicine discovery page.
* **Next Screen**: Navigates to `/find-medicines`.

---

### Screen: Auth Page (`/auth`)
**Purpose**: User registration, login, role selection, and 1-click credential filling.

#### 1. Log In / Create Account Toggle Tabs
* **Location**: Top of auth card, segmented pill switch.
* **Action**: User clicks either `Log In` or `Create Account`.
* **Result**: Switches between the login form (email/password) and registration form (name, role, phone, address).
* **Next Screen**: Remains on `/auth`, updating state and query parameter.

#### 2. Account Role Switcher (Register mode)
* **Location**: Top of registration form, two grid buttons (`Patient` vs `Pharmacy`).
* **Action**: User clicks either role.
* **Result**: Shows patient-specific fields or reveals `Pharmacy Name` and `Store Address` fields.
* **Next Screen**: Remains on `/auth?tab=register`.

#### 3. Fill Demo Patient Button
* **Location**: Bottom of auth card, under "Fill Demo Credentials", left card.
* **Action**: User clicks the card.
* **Result**: Pre-fills `patient@ayuva.demo` and `password123` into form fields and selects login tab.
* **Next Screen**: Remains on `/auth?tab=login` with fields filled.

#### 4. Fill Demo Pharmacy Button
* **Location**: Bottom of auth card, under "Fill Demo Credentials", right card.
* **Action**: User clicks the card.
* **Result**: Pre-fills `pharmacy1@ayuva.demo` and `password123` into form fields and selects login tab.
* **Next Screen**: Remains on `/auth?tab=login` with fields filled.

#### 5. Submit Auth Button
* **Location**: Bottom of form, full-width blue button (`Log In to Ayuva` or `Create Account`).
* **Action**: User clicks button or presses Enter.
* **Result**: Sends `POST /auth/login` or `POST /auth/register`, receives JWT bearer token, saves to localStorage.
* **Next Screen**: If role is patient $\to$ `/patient/dashboard`; if role is pharmacy $\to$ `/pharmacy/dashboard`.

---

### Screen: Patient Dashboard (`/patient/dashboard`)
**Purpose**: Patient command center showing today's schedule, refill warnings, intake compliance, and quick search.

#### 1. Refill Alert "Find Nearby Pharmacies" Button
* **Location**: Inside the peach-tinted Refill Required banner at the top.
* **Action**: User clicks `[ Find Nearby Pharmacies ]`.
* **Result**: Reads the low-stock medicine details (e.g., `Paracetamol 500mg Tablet`).
* **Next Screen**: Navigates to `/find-medicines?query=Paracetamol&strength=500mg&form=Tablet`.

#### 2. Mark Dose as Taken Button
* **Location**: Inside "Today's Schedule" card, beside any pending scheduled dose.
* **Action**: User clicks `[ Mark Taken ]`.
* **Result**: Sends `POST /medicine-logs` with status `TAKEN`. Decrements physical quantity in `patient_medicines`, re-computes `days_remaining`, and marks status badge green.
* **Next Screen**: Remains on `/patient/dashboard` with refreshed intake progress.

#### 3. In-App Reminder Modal Buttons
* **Location**: Floating bottom-right overlay (auto-triggers if a dose is pending).
* **Action**: User clicks `[ Mark Taken ]` or `[ Skip Dose ]`.
* **Result**: Sends `POST /medicine-logs`, dismisses modal, and updates daily adherence chart.
* **Next Screen**: Remains on `/patient/dashboard`.

#### 4. Global Search Bar (Topbar)
* **Location**: Top navigation header of DashboardLayout.
* **Action**: User types a medicine name (e.g., "Amoxicillin") and presses Enter.
* **Result**: Captures search query.
* **Next Screen**: Navigates to `/find-medicines?query=Amoxicillin`.

---

### Screen: Medicine Finder (`/find-medicines`)
**Purpose**: Primary availability discovery interface with compound search, Haversine filtering, OSRM road routes, Leaflet satellite map, and temporary reservation locks.

#### 1. Device GPS Location Button
* **Location**: Top Location bar, button with Compass icon (`Device GPS`).
* **Action**: User clicks button.
* **Result**: Invokes browser Geolocation API (`navigator.geolocation.getCurrentPosition`), fetches real-time GPS coordinates, reverse-geocodes to neighborhood name, and recalculates nearby stores.
* **Next Screen**: Stays on `/find-medicines`, updating map center and search results.

#### 2. Demo Location Selector Dropdown
* **Location**: Top Location bar, pill dropdown labeled `Demo Location:`.
* **Action**: User selects `Nerul, Navi Mumbai`, `Vashi, Navi Mumbai`, or `Kharghar, Navi Mumbai`.
* **Result**: Overrides search center coordinates to selected demo cluster, triggering immediate backend search and recentering map.
* **Next Screen**: Stays on `/find-medicines`.

#### 3. Custom Pin Button
* **Location**: Top Location bar, button labeled `Custom Pin`.
* **Action**: User clicks button.
* **Result**: Toggles a search input for forward-geocoding any city or pincode via OpenStreetMap Nominatim.
* **Next Screen**: Expands geocoding drawer directly above search filters.

#### 4. Medicine Search Input
* **Location**: Large rounded search field, left column of search card.
* **Action**: User types text (e.g., "Amoxicillin 500mg", "Dolo", "Azithromycin").
* **Result**: `parseSearchInput()` extracts brand, strength, and form. Triggers dropdown suggestions from catalog. Debounces API call by 350ms.
* **Next Screen**: Stays on `/find-medicines`, updating pharmacy results.

#### 5. Demo Medicine Quick Pills
* **Location**: Horizontal row of pills below search input (`Amoxicillin 500mg`, `Azithromycin 500mg`, `Montelukast 10mg`, etc.).
* **Action**: User clicks any pill.
* **Result**: Instantly sets `query`, `strength`, and `form`, and triggers search.
* **Next Screen**: Stays on `/find-medicines`.

#### 6. Search Radius Selector (Map & Controls)
* **Location**: Top-left of Leaflet Map canvas (`Radius: 2 km ▼`) and "Search within X km" empty state buttons.
* **Action**: User selects `1 km`, `2 km`, `3 km`, `5 km`, or `10 km`.
* **Result**: Updates radius filter. Backend filters stores where $\text{Haversine Distance} \le \text{Radius}$. Leaflet map redraws the dashed radius circle.
* **Next Screen**: Stays on `/find-medicines`.

#### 7. Map Tile Switcher (Satellite vs. Standard)
* **Location**: Top-left floating control on the Leaflet map canvas.
* **Action**: User toggles `🛰️ Satellite` or `🗺️ Standard`.
* **Result**: Switches map tiles between Esri World Imagery (high-resolution satellite) and CartoDB Positron (clean road map).
* **Next Screen**: Stays on `/find-medicines`.

#### 8. Recenter Map Button
* **Location**: Top-right floating control on the map canvas (`Crosshair` icon).
* **Action**: User clicks button.
* **Result**: Executes `map.flyTo([user_lat, user_lon], 14)` to re-center view on user coordinates.
* **Next Screen**: Stays on `/find-medicines`.

#### 9. Pharmacy Result Card (Card Click)
* **Location**: Any pharmacy card in the left results column or medical marker (`+`) on the map.
* **Action**: User clicks the card or map marker.
* **Result**: Sets `selectedPharmacy`. Requests OSRM road geometry. Map draws pink/blue driving polyline and fits bounds. Opens pharmacy info bottom-sheet on map.
* **Next Screen**: Stays on `/find-medicines`.

#### 10. Request Availability Button
* **Location**: Bottom-right of each pharmacy card (labeled `Request Availability`).
* **Action**: User clicks button.
* **Result**: Sends `POST /availability-requests` with medicine ID and required quantity. Button changes to `Waiting for Pharmacist...` with yellow pulsing badge.
* **Next Screen**: Stays on `/find-medicines`. Status persists until pharmacy confirms.

#### 11. Reserve for 15 Minutes Button
* **Location**: Bottom-right of pharmacy card (appears ONLY after pharmacy confirms availability).
* **Action**: User clicks `[ Reserve for 15 Minutes ]`.
* **Result**: Sends `POST /reservations?request_id={id}`. Backend locks units in `reserved_stock`, visible available units decrement, status becomes `✓ Ready for Pickup`, and a 15-minute countdown starts.
* **Next Screen**: Stays on `/find-medicines`.

#### 12. Get Directions Button
* **Location**: On pharmacy card actions and map popup (`Get Directions`).
* **Action**: User clicks button.
* **Result**: Focuses Leaflet map, highlights OSRM driving route polyline, and displays driving distance (km) and estimated travel time (minutes).
* **Next Screen**: Stays on `/find-medicines`.

---

### Screen: Prescriptions Page (`/patient/prescriptions`)
**Purpose**: Digital prescription storage, manual multi-medicine entry, and multi-medicine pharmacy matching.

#### 1. Upload / Add Prescription Button
* **Location**: Top right header, primary button (`Upload / Add Prescription`).
* **Action**: User clicks button.
* **Result**: Opens the "New Prescription" modal.
* **Next Screen**: Opens modal overlay on `/patient/prescriptions`.

#### 2. Add Medicine Item Row (Inside Modal)
* **Location**: Inside New Prescription modal, button labeled `+ Add Another Medicine`.
* **Action**: User clicks button.
* **Result**: Appends a new item row with `Medicine Dropdown`, `Required Quantity`, and `Unit`.
* **Next Screen**: Remains in modal.

#### 3. Save Prescription Button (Inside Modal)
* **Location**: Bottom of New Prescription modal, primary blue button.
* **Action**: User submits form.
* **Result**: Sends `POST /prescriptions` with list of items. Persists record in database. Closes modal and refreshes list.
* **Next Screen**: Returns to `/patient/prescriptions` with new prescription listed.

#### 4. Find All Medicines (Multi-Medicine Match Engine)
* **Location**: Bottom of each prescription card, button labeled `[ Find All Medicines (Fulfilment Match) ]`.
* **Action**: User clicks button.
* **Result**: Calls `GET /prescriptions/{id}/pharmacy-matches`. Evaluates stock across all candidate stores. Computes `Medicine Match %` and `Quantity Match %`.
* **Next Screen**: Expands ranking panel below prescription, highlighting pharmacies with `100% Complete Match` at the top with OSRM driving times.

---

### Screen: My Medicines Page (`/patient/medicines`)
**Purpose**: Personal medicine inventory, dosage tracking, intake history, and low-refill alerts.

#### 1. Active Medicines vs. Intake History Tabs
* **Location**: Top right header, segmented pill toggle.
* **Action**: User clicks either tab.
* **Result**: Toggles between the active medicine cards grid and the chronological intake log timeline.
* **Next Screen**: Stays on `/patient/medicines`.

#### 2. Add Medicine Button
* **Location**: Top right header, primary button (`+ Add Medicine`).
* **Action**: User clicks button.
* **Result**: Opens "Track New Medication" modal with fields: Medicine, Dosage, Daily Frequency, Current Quantity, Unit, Reminder Times, Notes.
* **Next Screen**: Opens modal on `/patient/medicines`.

#### 3. Delete Medicine Button
* **Location**: Top right corner of each medicine card (trash icon).
* **Action**: User clicks icon and confirms prompt.
* **Result**: Sends `DELETE /patient-medicines/{id}`. Removes record from database.
* **Next Screen**: Stays on `/patient/medicines` with card removed.

#### 4. Refill Now Button (On Low Stock Card)
* **Location**: Bottom of any medicine card where days remaining $\le 5$ (amber border).
* **Action**: User clicks `[ Refill Now ]`.
* **Result**: Reads medicine name and strength.
* **Next Screen**: Navigates to `/find-medicines?query={medicine_name}&strength={strength}`.

---

### Screen: Pharmacy Dashboard (`/pharmacy/dashboard`)
**Purpose**: Pharmacist command center with 10 modules for inventory, requests, reservations, sales, demand analytics, and expiry tracking.

#### 1. Confirm Request Button
* **Location**: Inside `tab=requests` (Medicine Requests table) on any row with status `PENDING`.
* **Action**: Pharmacist clicks `[ Confirm Available ]`.
* **Result**: Sends `PUT /availability-requests/{id}/confirm`. Updates status to `CONFIRMED`. Sets confirmed quantity equal to required quantity.
* **Next Screen**: Stays on requests tab. Patient's screen now unlocks the `[ Reserve for 15 Minutes ]` button.

#### 2. Decline Request Button
* **Location**: Inside `tab=requests` on any pending row.
* **Action**: Pharmacist clicks `[ Decline ]`.
* **Result**: Sends `PUT /availability-requests/{id}/decline`. Updates status to `NOT_AVAILABLE`.
* **Next Screen**: Stays on requests tab. Patient sees request marked unavailable.

#### 3. Add Medicine / Stock Button & Modal
* **Location**: Top action bar button `[ Add Medicine ]` or Inventory tab button.
* **Action**: Pharmacist selects a medicine, enters `Total Stock` (e.g., 50), selects `Unit`, and clicks `Add Stock`.
* **Result**: Sends `POST /inventory`. Increments or creates inventory record. Recalculates available units.
* **Next Screen**: Closes modal and updates inventory table.

#### 4. Record Sale Button & Modal
* **Location**: Top action bar button `[ Record Sale ]` or Sales tab button.
* **Action**: Pharmacist enters medicine ID, quantity sold, and clicks `Record Sale`.
* **Result**: Sends `POST /inventory/record-sale`. Decrements `total_stock`, creates a `Sale` record timestamped now, and feeds historical sales for demand forecasting.
* **Next Screen**: Closes modal, updates stock ledger, and refreshes sales chart.

#### 5. Demand Forecast Medicine Selector
* **Location**: Inside `tab=analytics` (Demand Forecasting), top dropdown menu.
* **Action**: Pharmacist selects a medicine (e.g., `Paracetamol 500mg Tablet`).
* **Result**: Calls `GET /analytics/demand/{pharmacy_id}/{med_id}?days=30`. Updates Recharts 30-day historical sales curve and orange dashed Moving Average forecast line.
* **Next Screen**: Stays on analytics tab with updated chart and metrics.

#### 6. Reorder Point (ROP) Parameter Sliders
* **Location**: Inside `tab=stock-analytics` (Stock Analytics), parameter controls for `Lead Time` and `Safety Stock`.
* **Action**: Pharmacist adjusts slider (e.g., Lead Time from 3 to 5 days, Safety Stock from 20 to 30 units).
* **Result**: Triggers instant recalculation of $\text{ROP} = (\text{Daily Demand} \times \text{Lead Time}) + \text{Safety Stock}$. If available units $\le \text{ROP}$, displays amber alert `⚠ Reorder Recommended`.
* **Next Screen**: Stays on stock-analytics tab.

---

## 6. MEDICINE SEARCH JOURNEY

### How Search Actually Works in the Code
AYUVA does not use generic fuzzy matching or imaginary AI recommendation vectors. It performs **Compound Medical Matching** across three specific attributes:

$$\text{Search Match} = \text{Medicine Name} \land \text{Dosage Strength} \land \text{Formulation Form}$$

```
Step 1: User Types Query into Search Field
        (e.g., "Amoxicillin 500mg Capsule" or "Dolo 650")
                           │
                           ▼
Step 2: Frontend Parsing (`parseSearchInput` in `MedicineFinderPage.jsx`)
        - Brand resolution dictionary:
          • "dolo" -> Name: "Paracetamol", Strength: "650mg", Form: "Tablet"
          • "calpol" -> Name: "Paracetamol", Strength: "500mg", Form: "Tablet"
          • "augmentin" / "mox" -> Name: "Amoxicillin", Strength: "500mg", Form: "Capsule"
          • "azithral" -> Name: "Azithromycin", Strength: "500mg", Form: "Tablet"
          • "cetzine" / "allegra" -> Name: "Cetirizine", Strength: "10mg", Form: "Tablet"
          • "glycomet" -> Name: "Metformin", Strength: "500mg", Form: "Tablet"
          • "vitamin d" -> Name: "Vitamin D3", Strength: "60000 IU", Form: "Capsule"
        - Regex extraction:
          • Strength: captures `(\d+\s*(?:mg|iu|ml|g|mcg)(?:\/\d+ml)?)`
          • Form: captures `(tablet|capsule|syrup)`
                           │
                           ▼
Step 3: Backend Query Execution (`/inventory/search` in `inventory.py`)
        - Queries Medicine table with SQL ILIKE:
          `Medicine.name.ilike('%amoxicillin%')`
          `Medicine.strength.ilike('%500mg%')`
          `Medicine.form.ilike('%capsule%')`
                           │
                           ▼
Step 4: Spatial Distance & Stock Ledger Evaluation
        - Calculates Haversine distance to each candidate store.
        - Excludes stores where distance > radius.
        - Checks inventory ledger: Available = Total - Reserved.
```

### Result Status Categories
Every returned pharmacy displays one of three honest availability states:
1. `Available in Demo Inventory (X units)`: Pharmacy has active simulated demo stock $> 0$.
2. `Availability requires confirmation`: Pharmacy exists nearby, but does not have pre-seeded demo stock. Patient can send an inquiry.
3. `Not available in demo inventory`: Pharmacy exists in database, but available units $= 0$.

---

## 7. PRESCRIPTION VAULT JOURNEY

### Architecture of the Prescription Vault
* **Location**: Reached via top navigation or sidebar link labeled `Prescriptions` (`/patient/prescriptions`).
* **Upload / Storage Implementation**:
  - Prescriptions are created by clicking `[ Upload / Add Prescription ]`.
  - A modal opens where the user inputs `Prescription Title` (e.g., "Monthly Chronic Care Rx"), `Doctor Name`, and adds structured medicine item rows.
  - Each item row specifies: `Medicine` (selected from canonical catalog), `Required Quantity`, and `Unit` (Strips, Bottles, Capsules).
  - Storage: Saved in database tables `prescriptions` and `prescription_items`.
  - **Extraction Truth**: In the current prototype, medicine items are **selected manually by the user from catalog dropdowns**. There is **no OCR or automated computer-vision parsing** of uploaded PDF/image files.

### Multi-Medicine Prescription Fulfillment Match Engine
The standout technical capability of the vault is the **Multi-Medicine Fulfillment Engine** (`GET /prescriptions/{id}/pharmacy-matches`):
* The user clicks `[ Find All Medicines (Fulfilment Match) ]` on any saved prescription.
* The backend evaluates every cluster pharmacy against all items in the prescription and calculates two deterministic mathematical scores:

#### 1. Medicine Match Percentage
$$\text{Medicine Match \%} = \left( \frac{\text{Fulfilled Items}}{\text{Total Required Items}} \right) \times 100$$

#### 2. Quantity Match Percentage
$$\text{Quantity Match \%} = \left( \frac{1}{N} \sum_{i=1}^{N} \min\left( \frac{\text{Available Stock}_i}{\text{Required Quantity}_i}, 1.0 \right) \right) \times 100$$

#### Ranking Order:
1. Pharmacies with complete match ($100\%$ fulfilled) placed first.
2. Highest medicine match percentage.
3. Highest quantity fulfillment percentage.
4. Shortest OSRM road travel time.

---

## 8. MY MEDICINES JOURNEY

### Architecture of the Medicine Tracker
* **Location**: Reached via sidebar or navbar link labeled `My Medicines` (`/patient/medicines`).
* **Data Stored per Medicine (`patient_medicines` table)**:
  - Medicine ID, Dosage string (e.g., "1 Tablet"), Dosage Units (numeric, e.g., 1.0), Daily Frequency (times per day, e.g., 2), Current Quantity (e.g., 30), Unit (Tablets, Capsules), Start Date, Notes.
  - Linked `medicine_schedules`: Specific reminder times (e.g., `09:00 AM`, `09:00 PM`).

### Automated Refill Calculation
The system calculates daily consumption and days of supply remaining mathematically without arbitrary guesswork:

$$\text{Daily Consumption} = \text{Dosage Units} \times \text{Daily Frequency}$$

$$\text{Days Remaining} = \frac{\text{Current Quantity}}{\text{Daily Consumption}}$$

### Refill Alerts & Discovery Integration
- **Refill Alert Threshold**: Whenever $\text{Days Remaining} \le 5.0\text{ days}$, the medicine card receives an amber border, and a prominent **Refill Required Banner** appears across the Patient Dashboard.
- **1-Click Search Hand-off**: Clicking `[ Find Nearby Pharmacies ]` on the refill banner immediately navigates to `/find-medicines`, pre-filling the medicine name, strength, and form.

### Intake Logging Workflow
- The user marks a scheduled dose as `TAKEN` from the dashboard or in-app reminder modal.
- Backend decreases `current_quantity` by `dosage_units`.
- Recomputes `days_remaining` and appends a record to `medicine_logs`.

---

## 9. LOCATION AND HAVERSINE JOURNEY

### Location Acquisition
1. **Live Location (Patient's Real World)**:
   - Acquired via browser Geolocation API (`navigator.geolocation.getCurrentPosition`).
   - Reverse-geocoded via OpenStreetMap Nominatim to display the user's actual street or sector name.
2. **Demo Locations (Testing Clusters)**:
   - `Nerul, Navi Mumbai`: Coordinates `(19.0330° N, 73.0169° E)`
   - `Vashi, Navi Mumbai`: Coordinates `(19.0771° N, 72.9986° E)`
   - `Kharghar, Navi Mumbai`: Coordinates `(19.0434° N, 73.0649° E)`

### Mathematical Model: Haversine Great-Circle Distance
Linear distance is computed using the spherical law of haversines with Earth radius $R = 6,371.0\text{ km}$:

$$\Delta \phi = \phi_2 - \phi_1, \quad \Delta \lambda = \lambda_2 - \lambda_1 \quad (\text{in radians})$$

$$a = \sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1) \cdot \cos(\phi_2) \cdot \sin^2\left(\frac{\Delta \lambda}{2}\right)$$

$$d = 2 R \cdot \operatorname{atan2}\left(\sqrt{a}, \sqrt{1 - a}\right)$$

### Strict Radius Filtering
Pharmacies where $d > r_{\text{selected}}$ are **strictly removed** from the results list:
$$\text{Filter Condition}: d \le r_{\text{selected}} \quad (r \in \{1.0, 2.0, 3.0, 5.0, 10.0\}\text{ km})$$

### Straight-Line vs. Actual Road Routing
* **Straight-Line Distance (Haversine)**: Used for circular radius eligibility and primary proximity sorting.
* **Road Routing (Project-OSRM)**: For eligible pharmacies, the backend queries the OSRM driving engine (`router.project-osrm.org`) to fetch:
  - Actual road travel distance in kilometers (accounts for one-way roads, flyovers, turns).
  - Estimated driving time in minutes.
  - GeoJSON turn-by-turn coordinate polyline geometry, rendered directly as a glowing route line on the Leaflet map.

---

## 10. INVENTORY JOURNEY

### Three-Tier Stock Ledger Architecture
Inventory in AYUVA is tracked using an active ledger equation:

$$\text{Available Stock} = \max(0, \text{Total Stock} - \text{Reserved Stock})$$

1. **Total Stock**: Physical units physically located inside the pharmacy store.
2. **Reserved Stock**: Units locked under an active, unexpired 15-minute customer reservation hold.
3. **Available Stock**: Units currently unreserved and available for immediate customer claim or walk-in sale.

### Stock Mutation Triggers
* **Adding Stock**: Pharmacist submits `POST /inventory` $\to$ `total_stock` increases $\to$ `available_stock` increases.
* **Recording a Sale**: Pharmacist submits `POST /inventory/record-sale` $\to$ `total_stock` decreases $\to$ sale logged in `sales` table.
* **Creating a Reservation**: Patient submits `POST /reservations` $\to$ `reserved_stock` increases $\to$ `available_stock` decreases.
* **Reservation Expiry / Cancellation**: Background release checks $\to$ `reserved_stock` decreases $\to$ `available_stock` restores.

---

## 11. RESERVATION JOURNEY

### The 15-Minute Temporary Hold Workflow
AYUVA implements a **15-minute reservation hold** to eliminate the risk of a patient driving to a pharmacy only to find the last box was sold minutes prior:

```
[Patient on Medicine Finder]
              │
              │  1. Clicks [ Request Availability ]
              ▼
[Status: PENDING] ───> Pharmacist alerted under "Medicine Requests" tab
              │
              │  2. Pharmacist clicks [ Confirm Available ]
              ▼
[Status: CONFIRMED] ──> Patient screen unlocks [ Reserve for 15 Minutes ] button
              │
              │  3. Patient clicks [ Reserve for 15 Minutes ]
              ▼
[Status: RESERVED] ───> Backend executes `reserve_stock()`:
                        • Checks `available_stock >= requested_quantity`
                        • `inv.reserved_stock += requested_quantity`
                        • Creates `Reservation` with `expires_at = now + 15 mins`
                        • 15-minute countdown starts on patient screen
              │
              ├──────────────────────────────────┐
              ▼                                  ▼
      Patient Arrives (Pickup)           15 Minutes Elapse (No Show)
      Pharmacist completes sale          `release_expired_reservations()` fires
      Stock marked COLLECTED             Status updated to EXPIRED
      Physical stock decremented         Stock unlocked back to Available!
```

### Lazy Stock Release Engine
To avoid requiring complex Celery or Redis daemons in local environments, AYUVA utilizes a **deterministic lazy release engine** (`release_expired_reservations(db)`). This function runs before every inventory search, request query, and reservation creation, querying:
$$\text{SELECT * FROM reservations WHERE status = 'ACTIVE' AND expires\_at} \le \text{UTC\_NOW()}$$
Any expired reservation immediately has its reserved units subtracted from `inv.reserved_stock` and its status updated to `EXPIRED`.

---

## 12. PHARMACY DEMAND INTELLIGENCE JOURNEY

AYUVA provides independent pharmacies with predictive inventory analytics without claiming unverified AI algorithms. All forecasting is based on verified **statistical and operational inventory mathematics**:

### 1. Moving Average Demand Forecasting (`demand_service.py`)
Predicts expected daily customer demand based on historical unit sales over an analysis window ($N = 30\text{ days}$):

$$\text{Predicted Daily Demand} = \frac{\sum_{i=1}^{N} \text{Units Sold}_i}{N}$$

Visualized on an interactive Recharts line chart comparing daily fluctuating sales against the smooth forecasted demand trend line.

### 2. Stock Coverage Days
Estimates how many days the current stock will last before completely stocking out:

$$\text{Stock Coverage Days} = \frac{\text{Available Stock}}{\text{Predicted Daily Demand}}$$

Categorized as:
- **Healthy**: $> 14\text{ days}$ of stock
- **Moderate**: $7\text{ to } 14\text{ days}$ of stock
- **Low**: $< 7\text{ days}$ of stock (urgent reorder required)

### 3. Reorder Point (ROP) Calculator
Calculates the exact inventory threshold where the pharmacy must place an order with their distributor to avoid stocking out while waiting for shipment:

$$\text{Reorder Point (ROP)} = (\text{Predicted Daily Demand} \times \text{Supplier Lead Time}) + \text{Safety Stock}$$

Where:
- **Supplier Lead Time**: Number of days required for the distributor to deliver goods (configurable slider: 1–14 days, default 3).
- **Safety Stock**: Buffer units held against sudden demand spikes (configurable slider: 5–50 units, default 20).
- **Automated Reorder Alert**: If $\text{Available Stock} \le \text{ROP}$, the system triggers:
  > *"⚠ Reorder Recommended: Current inventory is approaching or below the estimated reorder point."*

---

## 13. DATABASE / DEMO DATA VS LIVE DATA

To ensure complete clarity during evaluations and presentations, the following distinction must be maintained:

| Attribute | Live Operational Data (Real-World) | Seeded Demo Data (Testing Clusters) |
|---|---|---|
| **Patient Coordinates** | Acquired live from browser GPS (`navigator.geolocation`) when permitted. | Pre-configured coordinates for Navi Mumbai clusters (Nerul, Vashi, Kharghar). |
| **Real Pharmacies** | Dynamically discovered via OpenStreetMap Nominatim API around real user GPS coordinates. | Pre-configured pharmacies in Navi Mumbai clusters (*Wellness Forever*, *MedPlus*, *Apollo*, *Zeno Health*, *Raj Medicals*). |
| **Inventory Records** | Simulated demo records assigned to newly discovered stores to enable full testing. | Pre-seeded inventory across 9 canonical medicines with varying stock levels. |
| **Routing Geometry** | Real-world driving turn-by-turn geometry fetched live from Project-OSRM. | Real-world road geometry between selected demo coordinates and demo pharmacies. |
| **User Accounts** | Dynamic accounts created via registration form. | 4 1-click accounts (`patient@ayuva.demo`, `pharmacy1@ayuva.demo`, `pharmacy2@ayuva.demo`, `admin@ayuva.demo`). |

---

## 14. IMPLEMENTED VS DEMO/MOCK VS FUTURE FEATURES

| Feature Area | Status in Current Codebase | Exact Nature of Implementation |
|---|---|---|
| **Compound Medicine Search** | `FULLY IMPLEMENTED` | Matches `Name + Strength + Form` via SQL `ilike` and regex parser. |
| **Haversine Distance Filter** | `FULLY IMPLEMENTED` | Mathematical formula in `routing.py`. Strict radius cutoff ($1\text{--}10\text{ km}$). |
| **OSRM Road Routing** | `FULLY IMPLEMENTED` | Live API call to OSRM driving engine; polyline rendered on Leaflet map. |
| **Interactive Satellite Map** | `FULLY IMPLEMENTED` | Leaflet.js with Esri World Imagery (Satellite) and CartoDB (Standard). |
| **15-Min Reservation Hold** | `FULLY IMPLEMENTED` | Active ledger equation with lazy expiry release. |
| **Prescription Vault** | `FULLY IMPLEMENTED` | Manual multi-item entry; database storage; multi-item match engine. |
| **Prescription OCR Scanning** | `FUTURE CONCEPT` | Prescriptions currently use manual dropdown entry. No AI OCR exists. |
| **Medicine Refill Alerts** | `FULLY IMPLEMENTED` | Automatically triggers when days remaining $\le 5.0$. |
| **In-App Reminder Modal** | `FULLY IMPLEMENTED` | Scheduled dose modal with [Mark Taken] and [Skip Dose] logging. |
| **Demand Forecasting (Moving Avg)** | `FULLY IMPLEMENTED` | 30-day statistical moving average sales model visualized in Recharts. |
| **Stock Coverage & ROP Calculator**| `FULLY IMPLEMENTED` | Mathematical formulas with interactive parameter sliders. |
| **AI Demand Recommendation** | `FUTURE CONCEPT` | Demand engine is statistical moving average; not neural network AI. |
| **Live Pharmacy Inventory Sync**| `DEMO / SIMULATED` | Pre-seeded database entries. Commercial ERP/POS integration is future. |
| **Delivery Courier Dispatch** | `DELIBERATELY EXCLUDED` | AYUVA focuses on discovery and pickup; not delivery. |

---

## 15. BEST PROTOTYPE VIDEO FLOW

For a compelling, realistic prototype video demonstrating the complete closed loop between patient and pharmacy, follow this **4-Phase Sequence**:

```
PHASE 1: THE PATIENT'S REFILL PROBLEM (Dashboard & Refill Alert)
1. Open http://localhost:3000 -> Click [👤 Patient (Rahul)] on the Launchpad.
2. Observe Patient Dashboard: "Good Morning, Rahul Sharma 👋".
3. Point out the peach-tinted Refill Banner:
   "Refill Soon: Paracetamol 500mg supply running low — 3 days left".
4. Click [ Find Nearby Pharmacies ] directly on the banner.

PHASE 2: AVAILABILITY DISCOVERY & SATELLITE ROUTING (Medicine Finder)
5. Screen transitions to `/find-medicines` with Paracetamol 500mg Tablet pre-filled.
6. Show the Live Location / Demo Location selector set to Nerul, Navi Mumbai.
7. Demonstrate adjusting the radius from 2 km to 3 km; show map circle updating.
8. Click on a pharmacy card (e.g., Raj Medicals).
9. Show the Leaflet Satellite Map drawing the turn-by-turn road route via OSRM.
10. Highlight the straight-line distance vs. actual driving distance (km and travel mins).

PHASE 3: AVAILABILITY REQUEST & 15-MINUTE RESERVATION (Two-Way Ecosystem)
11. On the pharmacy card, click [ Request Availability ] -> status becomes "Waiting for Pharmacist...".
12. Use the Topbar Demo Switcher to switch to [ 🏥 Pharmacy 1 ].
13. On Pharmacy Dashboard, navigate to `Medicine Requests` tab.
14. Locate Rahul's request and click [ Confirm Available ] -> status becomes CONFIRMED.
15. Switch back to [ 👤 Patient (Rahul) ] via Demo Switcher.
16. On the pharmacy card, status is now CONFIRMED.
17. Click [ Reserve for 15 Minutes ] -> stock locks, available count drops, 15-min countdown starts!

PHASE 4: PHARMACY DEMAND INTELLIGENCE (Business Value)
18. Switch back to [ 🏥 Pharmacy 1 ].
19. Open the `Demand Forecast` tab -> show 30-day Moving Average line chart.
20. Open `Stock Analytics` tab -> demonstrate Stock Coverage Days and Reorder Point (ROP) Calculator.
21. Adjust the Lead Time slider -> show ROP recommendation updating in real time.
```

---

## 16. EXACT SCREEN-BY-SCREEN VIDEO SEQUENCE

| Step # | Screen Name | Action Taken by Demonstrator | Visual Result on Screen | Voiceover / Audio Emphasis |
|---|---|---|---|---|
| **01** | Landing Page (`/`) | Click `[👤 Patient (Rahul)]` on Launchpad Strip. | Instant login; redirects to Patient Dashboard. | "Meet Rahul, a patient managing chronic medication who needs a refill." |
| **02** | Patient Dashboard (`/patient/dashboard`) | Highlight Refill Banner; click `[ Find Nearby Pharmacies ]`. | Smooth transition to Medicine Finder with parameters pre-filled. | "AYUVA tracks his daily dosage and alerts him 3 days before his medicine runs out." |
| **03** | Medicine Finder (`/find-medicines`) | Click radius dropdown; toggle `2 km` to `3 km`. | Leaflet map expands dashed radius circle; results refresh. | "Instead of blindly driving to random shops, AYUVA scans pharmacies within his radius." |
| **04** | Medicine Finder (`/find-medicines`) | Click on the nearest pharmacy card. | Leaflet satellite map highlights store and renders blue OSRM road polyline. | "Using the Haversine formula for radius eligibility and OSRM for true road driving distance." |
| **05** | Medicine Finder (`/find-medicines`) | Click `[ Request Availability ]` button. | Button transitions to amber pulsing state: `Waiting for Pharmacist...`. | "Rahul sends an instant availability check directly to the pharmacist's counter." |
| **06** | Topbar Switcher | Click `[ 🏥 Pharmacy 1 ]` in Navbar demo switcher. | DashboardLayout transitions to Pharmacy Manager Portal. | "Now switching to the pharmacy manager's screen in real time." |
| **07** | Pharmacy Dashboard (`/pharmacy/dashboard?tab=requests`) | Click `Medicine Requests` tab; click `[ Confirm Available ]`. | Row updates to green `CONFIRMED` badge. | "The chemist verifies their shelf stock and confirms availability with one click." |
| **08** | Topbar Switcher | Switch back to `[ 👤 Patient (Rahul) ]`. | Patient card now displays green `✓ CONFIRMED` state and unlocks `[ Reserve for 15 Minutes ]`. | "Rahul's app immediately updates. He now locks in a guaranteed 15-minute hold." |
| **09** | Medicine Finder (`/find-medicines`) | Click `[ Reserve for 15 Minutes ]`. | Stock locks in ledger; available count drops; 15-minute countdown begins. | "His medicine is reserved. No walk-in customer can buy it while he travels." |
| **10** | Prescriptions (`/patient/prescriptions`) | Click `Prescriptions` in sidebar; click `[ Find All Medicines ]`. | Multi-medicine match panel expands, showing `100% Complete Match` at top. | "For complex prescriptions, AYUVA finds pharmacies that can fulfill all items in one visit." |
| **11** | Pharmacy Dashboard (`/pharmacy/dashboard?tab=analytics`) | Switch to Pharmacy; click `Demand Forecast` tab. | Recharts line chart displays historical unit sales vs. Moving Average forecast. | "Pharmacies gain predictive demand intelligence to order medicines before stockouts occur." |
| **12** | Stock Analytics (`/pharmacy/dashboard?tab=stock-analytics`) | Adjust `Lead Time` slider from 3 to 5 days. | Reorder Point (ROP) recalculates instantly; shows `⚠ Reorder Recommended`. | "Mathematical reorder point calculations protect local chemists from trapped capital and dead stock." |

---

## 17. FEATURES THAT SHOULD NOT BE CLAIMED

To protect the credibility of the presentation and evaluation, **NEVER CLAIM THE FOLLOWING**:

1. **DO NOT CLAIM ARTIFICIAL INTELLIGENCE OR MACHINE LEARNING**:
   - Demand forecasting uses a **statistical 30-day Moving Average** ($\sum \text{Sales}/N$), **NOT** an LSTM or neural network.
   - Proximity uses the **Haversine trigonometric formula**, **NOT** an AI spatial prediction model.
2. **DO NOT CLAIM AUTOMATED PRESCRIPTION OCR**:
   - Prescription items are **manually selected by the user** from catalog dropdowns. Do not claim the system uses computer vision to read doctor handwriting.
3. **DO NOT CLAIM TO BE A DELIVERY COMPANY**:
   - AYUVA does not have couriers, delivery bikes, or dark stores. Its core model is **walk-in store pickup** and **local inventory discovery**.
4. **DO NOT CLAIM REAL-TIME LIVE ERP SYNCHRONIZATION**:
   - Inventory in the prototype is **simulated demo inventory** designed to showcase the complete workflow. Do not claim a live commercial EDI link to 10,000 retail cash registers.
5. **DO NOT CLAIM UNVERIFIED MARKET SIZES**:
   - Focus on the real operational problem: wasted travel, blind phone calls, and delivery app coverage gaps.

---

## 18. PRESENTATION CLAIM → PROTOTYPE SCREEN MAPPING

This section maps each slide of your existing 6-slide presentation directly to the visual proof inside the live prototype:

| Existing Slide Title | Existing Presentation Claim | Exact Screen to Show in Prototype Video / Demo | Specific UI Element That Proves the Claim |
|---|---|---|---|
| **Slide 1: Problem & Opportunity** | *"Patients do not know which nearby pharmacy has required medicine; delivery apps fail outside dense metros."* | `PatientDashboard.jsx` (`/patient/dashboard`) | Refill Warning Banner showing `Paracetamol 500mg supply running low (3 days left)` and the information gap before searching. |
| **Slide 2: Our Solution** | *"AYUVA connects patient demand with nearby pharmacy inventory for verified walk-in pickup."* | `MedicineFinderPage.jsx` (`/find-medicines`) | Pharmacy Result Cards displaying `Available in Demo Inventory (X units)` vs `Requires Confirmation`, plus `[ Reserve for 15 Minutes ]`. |
| **Slide 3: Prototype Flowchart** | *"4 steps: Search -> Location/Haversine -> Check Inventory -> Request/Reserve & Pickup."* | `MedicineFinderPage.jsx` + `PharmacyDashboard.jsx` | Complete interaction: User clicks `Request Availability` $\to$ Chemist clicks `Confirm` $\to$ User clicks `Reserve for 15 Minutes`. |
| **Slide 4: Technical Approach** | *"Mathematical Haversine formula, strict radius filtering, and OSRM turn-by-turn road geometry."* | `MedicineFinderPage.jsx` + `LeafletMap.jsx` | Radius selector ($1\text{--}10\text{ km}$), dashed radius boundary circle, and glowing blue OSRM road route polyline with driving km and minutes. |
| **Slide 5: Who Benefits & Market** | *"Win-win ecosystem: Patients save wasted travel; pharmacies gain walk-in customers and demand signals."* | `PharmacyDashboard.jsx` (`tab=requests` & `tab=reservations`) | Incoming Customer Requests table showing patient names, requested items, and active 15-minute reservation countdown holds. |
| **Slide 6: What Makes Us Different** | *"Asset-light model unlocking existing neighborhood pharmacy stock; predictive demand forecasting without dark stores."* | `PharmacyDashboard.jsx` (`tab=analytics` & `tab=stock-analytics`) | Recharts 30-day Moving Average demand curve, Stock Coverage Days indicator, and interactive Reorder Point (ROP) calculator. |

---

## 19. FINAL ONE-PAGE PROTOTYPE TRUTH SUMMARY

```
====================================================================================================
                              AYUVA ONE-PAGE PROTOTYPE TRUTH SUMMARY
====================================================================================================

1. CORE IDENTITY:
   AYUVA is a decentralized medicine availability discovery and pharmacy connectivity platform.
   It is NOT a 10-minute courier or delivery app. It answers: "Which nearby pharmacy has my
   medicine right now so I don't waste time calling or driving blindly?"

2. TARGET PERSONAS & DEMO ACCOUNTS:
   - Patient: Rahul Sharma (`patient@ayuva.demo` / `password123`)
   - Pharmacy 1: Jay Bhavani Chemist (`pharmacy1@ayuva.demo` / `password123`)
   - Pharmacy 2: Om Medical Chemist (`pharmacy2@ayuva.demo` / `password123`)
   - Admin: Ayuva Platform Administrator (`admin@ayuva.demo` / `password123`)

3. GEOGRAPHIC & LOCATION CLARITY:
   - Live Location: Real-time device GPS acquired via browser Geolocation API when permitted.
   - Demo Data Clusters: Pre-seeded pharmacy clusters in Navi Mumbai (Nerul, Vashi, Kharghar).
   - Dynamic Discovery: Discovers real-world pharmacies worldwide via OpenStreetMap Nominatim API.

4. MATHEMATICAL & ALGORITHMIC RIGOR:
   - Proximity: Haversine great-circle formula: d = 2R · atan2(√a, √(1-a)), R = 6371 km.
   - Radius Filtering: Strict boundaries at 1 km, 2 km, 3 km, 5 km, 10 km.
   - Road Routing: Live OSRM driving engine returning true road distance, travel duration, and polyline.
   - Stock Ledger: Available Stock = Total Stock - Reserved Stock.
   - 15-Minute Hold: Active reservation ledger with automated lazy expiry release.
   - Multi-Medicine Match: Evaluates Medicine Match % and Quantity Match % across prescriptions.
   - Demand Intelligence: 30-day Moving Average sales forecast, Coverage Days, and Reorder Point (ROP).

5. COMPLETE USER LOOP:
   Patient searches compound (Name + Strength + Form) -> Checks verified inventory within radius ->
   Inspects satellite road route -> Sends availability request -> Pharmacist confirms -> Patient locks
   15-minute hold -> Patient visits for walk-in pickup -> Pharmacy logs transaction & demand signals.

====================================================================================================
```
