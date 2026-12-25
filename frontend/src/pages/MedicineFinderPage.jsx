import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search, MapPin, CheckCircle2, Clock, Navigation, ShieldCheck,
  AlertCircle, Pill, ChevronRight, Lock, Sparkles, Filter, RefreshCw,
  Compass, Globe, AlertTriangle, MoreHorizontal, Eye, X
} from 'lucide-react';
import { inventoryAPI, requestAPI, pharmacyAPI, patientAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LeafletMap } from '../components/LeafletMap';
import { ErrorBoundary } from '../components/ErrorBoundary';

// Smart parsing of medicine name, strength, and form from user input
export const parseSearchInput = (rawQuery, rawStrength, rawForm) => {
  let cleanQuery = (rawQuery || '').trim();
  let strength = rawStrength || '';
  let form = rawForm || '';

  if (!cleanQuery) return { query: '', strength, form };

  const BRAND_MAP = {
    dolo: { name: 'Paracetamol', strength: '650mg', form: 'Tablet' },
    calpol: { name: 'Paracetamol', strength: '500mg', form: 'Tablet' },
    crocin: { name: 'Paracetamol', strength: '500mg', form: 'Tablet' },
    augmentin: { name: 'Amoxicillin', strength: '500mg', form: 'Capsule' },
    mox: { name: 'Amoxicillin', strength: '500mg', form: 'Capsule' },
    azithral: { name: 'Azithromycin', strength: '500mg', form: 'Tablet' },
    zithromax: { name: 'Azithromycin', strength: '500mg', form: 'Tablet' },
    cetzine: { name: 'Cetirizine', strength: '10mg', form: 'Tablet' },
    zyrtec: { name: 'Cetirizine', strength: '10mg', form: 'Tablet' },
    allegra: { name: 'Cetirizine', strength: '10mg', form: 'Tablet' },
    glycomet: { name: 'Metformin', strength: '500mg', form: 'Tablet' },
    glucophage: { name: 'Metformin', strength: '500mg', form: 'Tablet' },
    'vitamin d': { name: 'Vitamin D3', strength: '60000 IU', form: 'Capsule' },
    vitamind: { name: 'Vitamin D3', strength: '60000 IU', form: 'Capsule' },
  };

  const lower = cleanQuery.toLowerCase();
  for (const [brand, info] of Object.entries(BRAND_MAP)) {
    if (lower.startsWith(brand)) {
      cleanQuery = info.name;
      if (!strength) strength = info.strength;
      if (!form) form = info.form;
      break;
    }
  }

  // Extract strength if typed into search box (e.g. 650mg, 500mg, 10mg, 60000 IU, 120mg/5ml)
  const strengthMatch = cleanQuery.match(/(\b\d+\s*(?:mg|iu|ml|g|mcg)(?:\/\d+ml)?\b)/i);
  if (strengthMatch) {
    if (!strength) {
      let st = strengthMatch[1].replace(/\s+/g, ' ');
      if (/iu/i.test(st)) st = st.toUpperCase();
      else st = st.toLowerCase();
      strength = st;
    }
    cleanQuery = cleanQuery.replace(strengthMatch[0], '').trim();
  }

  // Extract form if typed into search box (tablet, capsule, syrup)
  const formMatch = cleanQuery.match(/\b(tablet|capsule|syrup)\b/i);
  if (formMatch) {
    if (!form) {
      form = formMatch[1].charAt(0).toUpperCase() + formMatch[1].slice(1).toLowerCase();
    }
    cleanQuery = cleanQuery.replace(formMatch[0], '').trim();
  }

  return { query: cleanQuery.trim(), strength, form };
};

// Demo Location Options for Navi Mumbai clusters
export const DEMO_LOCATIONS = [
  { id: 'current', label: 'Current Location', subtitle: 'Live Device GPS / Default', lat: null, lon: null },
  { id: 'nerul', label: 'Nerul, Navi Mumbai', subtitle: 'Sector 19 & Railway Station', lat: 19.0330, lon: 73.0169 },
  { id: 'vashi', label: 'Vashi, Navi Mumbai', subtitle: 'Sector 17 & Palm Beach', lat: 19.0771, lon: 72.9986 },
  { id: 'kharghar', label: 'Kharghar, Navi Mumbai', subtitle: 'Sector 12 & Central Park', lat: 19.0434, lon: 73.0649 },
];

export const DEMO_MEDICINES = [
  { name: 'Amoxicillin', strength: '500mg', form: 'Capsule', highlight: 'Available at Wellness Forever & Zeno Health' },
  { name: 'Azithromycin', strength: '500mg', form: 'Tablet', highlight: 'Available at MedPlus only' },
  { name: 'Montelukast', strength: '10mg', form: 'Tablet', highlight: 'Available at Raj Medicals / MedPlus Sector 10' },
  { name: 'Cetirizine', strength: '10mg', form: 'Tablet', highlight: 'Antihistamine / Allergy' },
  { name: 'Vitamin D3', strength: '60000 IU', form: 'Capsule', highlight: 'High Potency Supplement' },
];

export const MedicineFinderPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('query') || 'Amoxicillin';
  const initialStrength = searchParams.get('strength') || '500mg';
  const initialForm = searchParams.get('form') || 'Capsule';
  const initialPharmacyId = searchParams.get('pharmacy_id') || null;

  const {
    userLocation,
    setUserLocation,
    requestBrowserLocation,
    setManualLocation,
    setDemoFallbackLocation,
  } = useAuth();

  const [query, setQuery] = useState(initialQuery);
  const [strength, setStrength] = useState(initialStrength);
  const [form, setForm] = useState(initialForm);

  const [selectedDemoLoc, setSelectedDemoLoc] = useState('current');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);
  const [activeRouteGeometry, setActiveRouteGeometry] = useState(null);
  const [radius, setRadius] = useState(2.0); // Default strict 2 KM radius

  // Catalog for autocomplete and instant matches
  const [catalog, setCatalog] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef(null);

  // Manual Location Search State
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualQuery, setManualQuery] = useState('');
  const [geocodingLoading, setGeocodingLoading] = useState(false);
  const [geoError, setGeoError] = useState('');

  // Availability Request & Reservation Tracking State
  const [requestStatuses, setRequestStatuses] = useState({});
  const [requestingId, setRequestingId] = useState(null);
  const [reservingId, setReservingId] = useState(null);

  // Load catalog medicines for instant suggestions
  useEffect(() => {
    patientAPI.getAllCatalogMedicines()
      .then((res) => setCatalog(res.data || []))
      .catch(() => {});
  }, []);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 1. Sync search inputs whenever searchParams change (e.g. clicking Find Nearby from dashboard)
  useEffect(() => {
    const qParam = searchParams.get('query');
    const sParam = searchParams.get('strength');
    const fParam = searchParams.get('form');
    if (qParam !== null) setQuery(qParam);
    if (sParam !== null) setStrength(sParam);
    if (fParam !== null) setForm(fParam);
  }, [searchParams]);

  // 2. Proactively prioritize user GPS location on mount
  useEffect(() => {
    const initLocation = async () => {
      try {
        const loc = await requestBrowserLocation();
        if (loc?.lat && loc?.lon) {
          executeSearch(2.0, { lat: loc.lat, lon: loc.lon });
          return;
        }
      } catch (e) {
        // Geolocation not granted or failed
      }
      executeSearch(2.0);
    };
    initLocation();
  }, []);

  // 3. Execute dynamic pharmacy search whenever coordinates, filters, or radius change
  const executeSearch = async (overrideRadius, overrideCoords, overrideQuery, overrideStrength, overrideForm) => {
    const rawQ = overrideQuery !== undefined ? overrideQuery : query;
    const rawS = overrideStrength !== undefined ? overrideStrength : strength;
    const rawF = overrideForm !== undefined ? overrideForm : form;

    const parsed = parseSearchInput(rawQ, rawS, rawF);

    const lat = overrideCoords?.lat !== undefined ? overrideCoords.lat : (userLocation?.lat || 18.9892);
    const lon = overrideCoords?.lon !== undefined ? overrideCoords.lon : (userLocation?.lon || 73.1275);
    const effectiveRadius = overrideRadius !== undefined ? overrideRadius : (radius || 2.0);

    setLoading(true);
    setSearchError(null);
    try {
      const res = await inventoryAPI.search({
        query: parsed.query,
        strength: parsed.strength,
        form: parsed.form,
        user_lat: lat,
        user_lon: lon,
        radius: effectiveRadius,
      });

      // Strict distance check: distance <= effectiveRadius (handled by backend and confirmed here)
      const validResults = (res?.data || []).filter(item => {
        const d = item?.pharmacy?.distance_km;
        return d !== undefined && d !== null ? d <= effectiveRadius : true;
      });

      setResults(validResults);

      if (validResults.length > 0) {
        if (initialPharmacyId) {
          const match = validResults.find(r => r?.pharmacy?.id === parseInt(initialPharmacyId));
          handleSelectPharmacy(match || validResults[0]);
        } else {
          handleSelectPharmacy(validResults[0]);
        }
      } else {
        setSelectedPharmacy(null);
        setActiveRouteGeometry(null);
      }

      // Check existing requests to update UI states safely
      try {
        const reqsRes = await requestAPI.getRequests();
        const statusMap = {};
        (reqsRes?.data || []).forEach((req) => {
          if (req?.pharmacy_id) {
            statusMap[req.pharmacy_id] = {
              status: req.status,
              requestId: req.id,
              reservation: req.reservation,
            };
          }
        });
        setRequestStatuses(statusMap);
      } catch (e) {}

    } catch (e) {
      console.error('Search error:', e);
      setSearchError('Unable to load pharmacies at the moment. Please check your network or try again.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Debounce search so keystrokes don't thrash the API
  useEffect(() => {
    const timer = setTimeout(() => {
      executeSearch();
    }, 350);
    return () => clearTimeout(timer);
  }, [userLocation.lat, userLocation.lon, radius, query, strength, form]);

  const handleSelectPharmacy = (pharmacyResult) => {
    if (!pharmacyResult) {
      setSelectedPharmacy(null);
      setActiveRouteGeometry(null);
      return;
    }
    setSelectedPharmacy(pharmacyResult.pharmacy || null);
    if (Array.isArray(pharmacyResult.route_geometry) && pharmacyResult.route_geometry.length > 0) {
      setActiveRouteGeometry(pharmacyResult.route_geometry);
    } else {
      setActiveRouteGeometry(null);
    }
  };

  const handleRadiusChange = (newRadius) => {
    setRadius(newRadius);
    executeSearch(newRadius);
  };

  const handleQuickSearch = (medName, medStrength, medForm) => {
    setQuery(medName);
    setStrength(medStrength || '');
    setForm(medForm || '');
    setShowSuggestions(false);
    executeSearch(radius, undefined, medName, medStrength, medForm);
  };

  const handleSelectSuggestion = (med) => {
    setQuery(med.name);
    setStrength(med.strength || '');
    setForm(med.form || '');
    setShowSuggestions(false);
    executeSearch(radius, undefined, med.name, med.strength, med.form);
  };

  const handleSelectDemoLocation = (locId) => {
    setSelectedDemoLoc(locId);
    if (locId === 'current') {
      handleUseCurrentLocation();
      return;
    }
    const match = DEMO_LOCATIONS.find((l) => l.id === locId);
    if (match && match.lat && match.lon) {
      const newLoc = {
        lat: match.lat,
        lon: match.lon,
        isCustom: true,
        address: match.label,
      };
      setUserLocation(newLoc);
      executeSearch(radius, { lat: match.lat, lon: match.lon });
    }
  };

  const handleUseCurrentLocation = async () => {
    setSelectedDemoLoc('current');
    try {
      setLoading(true);
      const loc = await requestBrowserLocation();
      const targetLat = loc?.lat || 18.9892;
      const targetLon = loc?.lon || 73.1275;
      await executeSearch(radius, { lat: targetLat, lon: targetLon });
    } catch (e) {
      console.warn('Geolocation failed:', e);
      await executeSearch(radius, { lat: 18.9892, lon: 73.1275 });
    } finally {
      setLoading(false);
    }
  };

  const handleManualLocationSubmit = async () => {
    if (!manualQuery.trim()) return;
    setGeocodingLoading(true);
    setGeoError('');
    try {
      const res = await pharmacyAPI.geocode(manualQuery.trim());
      if (res.data && res.data.latitude && res.data.longitude) {
        const manualLoc = setManualLocation(
          res.data.latitude,
          res.data.longitude,
          res.data.display_name
        );
        setShowManualInput(false);
        executeSearch(2.0, { lat: manualLoc.lat, lon: manualLoc.lon });
      } else {
        setGeoError('Location could not be found. Please try another search term.');
      }
    } catch (e) {
      setGeoError('Could not reach geocoding service. Please try again.');
    } finally {
      setGeocodingLoading(false);
    }
  };

  const handleRequestConfirmation = async (item) => {
    setRequestingId(item.pharmacy.id);
    try {
      const res = await requestAPI.createRequest({
        pharmacy_id: item.pharmacy.id,
        items: [
          {
            medicine_id: item.matched_medicine?.id || 1,
            required_quantity: 2,
            unit: item.unit || 'Strips',
          }
        ],
        note: 'Patient request from Ayuva medicine finder',
      });

      setRequestStatuses((prev) => ({
        ...prev,
        [item.pharmacy.id]: {
          status: 'PENDING',
          requestId: res.data.id,
          reservation: null,
        }
      }));
    } catch (e) {
      console.error('Confirmation request failed:', e);
      if (e.response?.status === 401) {
        alert('Please log in as a patient to send an availability request.');
      } else {
        alert(e.response?.data?.detail || 'Could not send availability request. Please try again.');
      }
    } finally {
      setRequestingId(null);
    }
  };

  const handleReserve = async (pharmacyId, requestId) => {
    setReservingId(pharmacyId);
    try {
      const res = await requestAPI.createReservation(requestId);
      setRequestStatuses((prev) => ({
        ...prev,
        [pharmacyId]: {
          ...prev[pharmacyId],
          status: 'RESERVED',
          reservation: res.data,
        }
      }));
      await executeSearch();
    } catch (e) {
      alert(e.response?.data?.detail || 'Reservation failed.');
    } finally {
      setReservingId(null);
    }
  };

  return (
    <div className="space-y-7 max-w-[1520px] mx-auto pb-12">

      {/* TOP LOCATION & DEMO SELECTOR BAR (No duplicate heading) */}
      <div className="card-saas p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#EBF4FD] text-[#0072D8] flex items-center justify-center flex-shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748B]">
              Active Search Center
            </div>
            <div className="text-sm font-bold text-[#1E293B] flex items-center gap-2 mt-0.5 flex-wrap">
              <span>{userLocation?.address || (selectedDemoLoc !== 'current' ? DEMO_LOCATIONS.find(l => l.id === selectedDemoLoc)?.label : 'Current Location (GPS)')}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EBF4FD] text-[#0072D8]">
                {radius} km radius
              </span>
            </div>
          </div>
        </div>

        {/* LOCATION CONTROLS & DEMO SELECTOR */}
        <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
          
          {/* Demo Location Selector Dropdown */}
          <div className="flex items-center gap-1.5 bg-[#F8FAFC] border border-[#CBD5E1] hover:border-[#0072D8] px-3 py-1.5 rounded-full text-xs font-semibold shadow-soft-sm transition-all">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748B]">
              Demo Location:
            </span>
            <select
              value={selectedDemoLoc}
              onChange={(e) => handleSelectDemoLocation(e.target.value)}
              className="bg-transparent text-xs font-bold text-[#0072D8] focus:outline-none cursor-pointer"
            >
              <option value="current">Current Location (GPS)</option>
              <option value="nerul">Nerul, Navi Mumbai</option>
              <option value="vashi">Vashi, Navi Mumbai</option>
              <option value="kharghar">Kharghar, Navi Mumbai</option>
            </select>
          </div>

          {/* Detect Current Location */}
          <button
            onClick={handleUseCurrentLocation}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition-all ${
              selectedDemoLoc === 'current'
                ? 'bg-[#0072D8] text-white border-[#0072D8] shadow-soft-sm'
                : 'bg-white text-[#0072D8] border-[#CBD5E1] hover:bg-[#F8FAFC]'
            }`}
            title="Detect and use your real GPS coordinates"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Device GPS</span>
          </button>

          <button
            onClick={() => setShowManualInput(!showManualInput)}
            className="btn-saas-white px-3 py-1.5 text-xs font-semibold text-[#64748B] hover:text-[#0072D8]"
          >
            Custom Pin
          </button>
        </div>
      </div>

      {/* Manual Location Search Input */}
      {showManualInput && (
        <div className="card-saas p-4 bg-white border border-[#E2E8F0] shadow-soft">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <input
                type="text"
                value={manualQuery}
                onChange={(e) => setManualQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleManualLocationSubmit()}
                placeholder="Search city, area, or pin code (e.g. 410206, Nerul, Vashi, Kharghar)..."
                className="w-full pl-9 pr-3 py-2 rounded-full border border-[#E2E8F0] focus:outline-none focus:border-[#0072D8] text-xs text-[#1E293B] bg-[#F8FAFC]"
              />
              <Globe className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handleManualLocationSubmit}
                disabled={geocodingLoading || !manualQuery.trim()}
                className="btn-teal-primary py-2 px-4 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{geocodingLoading ? 'Locating...' : 'Search'}</span>
              </button>
              <button
                onClick={() => setShowManualInput(false)}
                className="px-3 py-2 text-xs font-semibold text-[#64748B] hover:text-[#1E293B]"
              >
                Cancel
              </button>
            </div>
          </div>
          {geoError && (
            <p className="text-xs text-rose-600 mt-2 font-medium flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> {geoError}
            </p>
          )}
        </div>
      )}

      {/* ====================================================
          LARGE ROUNDED SEARCH FIELD (Dashboard SaaS Style)
          ==================================================== */}
      <div className="card-saas p-5 sm:p-6 card-saas-hover">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
          
          <div className="sm:col-span-5 relative" ref={searchContainerRef}>
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#64748B] mb-1">
              Search medicine
            </label>
            <div className="relative">
              <input
                type="text"
                value={query}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setShowSuggestions(false);
                    executeSearch();
                  }
                }}
                placeholder="Amoxicillin 500mg, Azithromycin, Montelukast, Cetirizine..."
                className="w-full pl-10 pr-9 py-2.5 rounded-full border border-[#E2E8F0] focus:outline-none focus:border-[#0072D8] focus:ring-1 focus:ring-[#0072D8]/20 text-xs font-semibold bg-[#F8FAFC] focus:bg-white transition-all"
              />
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3" />
              {query && (
                <button
                  onClick={() => {
                    setQuery('');
                    setShowSuggestions(false);
                    executeSearch(radius, undefined, '', strength, form);
                  }}
                  className="absolute right-3.5 top-3 text-[#94A3B8] hover:text-[#1E293B]"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Autocomplete Suggestions Dropdown */}
            {showSuggestions && catalog.length > 0 && query.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-[68px] z-30 bg-white border border-[#E2E8F0] rounded-2xl shadow-soft-lg max-h-60 overflow-y-auto divide-y divide-[#F1F5F9]">
                {catalog
                  .filter((m) =>
                    m.name.toLowerCase().includes(query.toLowerCase()) ||
                    (m.generic_name && m.generic_name.toLowerCase().includes(query.toLowerCase())) ||
                    (m.category && m.category.toLowerCase().includes(query.toLowerCase()))
                  )
                  .slice(0, 6)
                  .map((med) => (
                    <button
                      key={med.id}
                      onClick={() => handleSelectSuggestion(med)}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#F8FAFC] flex items-center justify-between gap-3 text-xs transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Pill className="w-3.5 h-3.5 text-[#0072D8] flex-shrink-0" />
                        <div>
                          <div className="font-bold text-[#1E293B]">
                            {med.name} <span className="text-[#0072D8]">{med.strength}</span>
                          </div>
                          <div className="text-[10px] text-[#64748B]">
                            {med.generic_name} • {med.form}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-semibold text-[#0072D8] bg-[#EBF4FD] px-2 py-0.5 rounded-full">
                        {med.category || 'Medicine'}
                      </span>
                    </button>
                  ))}
              </div>
            )}
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#64748B] mb-1">
              Strength
            </label>
            <select
              value={strength}
              onChange={(e) => setStrength(e.target.value)}
              className="w-full px-3 py-2.5 rounded-full border border-[#E2E8F0] focus:outline-none focus:border-[#0072D8] text-xs font-semibold bg-[#F8FAFC]"
            >
              <option value="">Any Strength</option>
              <option value="500mg">500mg</option>
              <option value="650mg">650mg</option>
              <option value="10mg">10mg</option>
              <option value="60000 IU">60000 IU</option>
              <option value="120mg/5ml">120mg/5ml</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#64748B] mb-1">
              Form
            </label>
            <select
              value={form}
              onChange={(e) => setForm(e.target.value)}
              className="w-full px-3 py-2.5 rounded-full border border-[#E2E8F0] focus:outline-none focus:border-[#0072D8] text-xs font-semibold bg-[#F8FAFC]"
            >
              <option value="">Any Form</option>
              <option value="Tablet">Tablet</option>
              <option value="Capsule">Capsule</option>
              <option value="Syrup">Syrup</option>
            </select>
          </div>

          <div className="sm:col-span-2 flex items-end">
            <button
              onClick={() => executeSearch()}
              disabled={loading}
              className="w-full py-2.5 px-4 btn-teal-primary text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{loading ? 'Searching...' : 'Search'}</span>
            </button>
          </div>

        </div>

        {/* Quick Demo Search Medicine Pills */}
        <div className="mt-3.5 pt-3 border-t border-[#E2E8F0] flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-bold text-[#64748B] flex items-center gap-1 mr-1">
            <Sparkles className="w-3 h-3 text-[#0072D8]" /> Demo Medicines:
          </span>
          {DEMO_MEDICINES.map((pill, pIdx) => {
            const isCurrent = query.toLowerCase().includes(pill.name.toLowerCase());
            return (
              <button
                key={pIdx}
                onClick={() => handleQuickSearch(pill.name, pill.strength, pill.form)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all border ${
                  isCurrent
                    ? 'bg-[#0072D8] text-white border-[#0072D8] shadow-soft-sm font-bold'
                    : 'bg-white hover:bg-[#EBF4FD] text-[#1E293B] hover:text-[#0072D8] border-[#E2E8F0]'
                }`}
                title={pill.highlight}
              >
                <span>{pill.name} {pill.strength}</span>
              </button>
            );
          })}
        </div>

        {/* Info banner */}
        <div className="mt-3 pt-3 border-t border-[#E2E8F0] flex items-center justify-between flex-wrap gap-2 text-[11px] text-[#64748B]">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0072D8] flex-shrink-0" />
            <span>
              Searching within <strong className="text-[#0072D8]">{radius} km radius</strong> of your location.
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[#64748B]">
              Haversine Distance Filter Active
            </span>
          </div>
        </div>
      </div>


      {/* Main Content Split: Pharmacy Cards (Left) & Satellite Leaflet Map (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        
        {/* Left Column: Pharmacy Results */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between text-xs text-[#64748B] px-1 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#1E293B]">
                {results.length} Nearby Medical Shops Discovered
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EBF4FD] text-[#0072D8]">
                {radius} km radius
              </span>
            </div>
            <span>Sorted by: Proximity (Nearest &rarr; Farthest)</span>
          </div>

          {searchError && (
            <div className="card-saas p-4 bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{searchError}</span>
              </div>
              <button
                onClick={() => executeSearch()}
                className="btn-saas-white px-3 py-1 text-xs font-semibold hover:bg-white"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="card-saas rounded-3xl p-10 bg-white text-center">
              <RefreshCw className="w-7 h-7 text-[#0072D8] animate-spin mx-auto mb-3" />
              <h3 className="text-sm font-bold text-[#1E293B]">Calculating Haversine distances for nearby pharmacies...</h3>
              <p className="text-xs text-[#64748B] mt-1">Filtering verified stores within {radius} km of your coordinates.</p>
            </div>
          ) : results.length > 0 ? (
            results.map((item, idx) => {
              if (!item) return null;
              const pharm = item.pharmacy || {};
              const pharmId = pharm.id || idx;
              const reqInfo = (pharm.id && requestStatuses[pharm.id]) || {};
              const isPending = reqInfo?.status === 'PENDING';
              const isConfirmed = reqInfo?.status === 'CONFIRMED';
              const isReserved = reqInfo?.status === 'RESERVED';
              const isSelected = selectedPharmacy?.id === pharm.id;
              const hasStock = Number(item.available_stock) > 0;

              return (
                /* REDESIGNED PHARMACY RESULT CARD */
                <div
                  key={pharmId}
                  id={`pharmacy-card-${pharmId}`}
                  onClick={() => handleSelectPharmacy(item)}
                  className={`p-5 rounded-2xl cursor-pointer transition-all duration-200 border ${
                    isSelected
                      ? 'bg-[#F1F5F7] border-[#0072D8] shadow-soft ring-1 ring-[#0072D8]/30'
                      : 'bg-[#F8FAFC] hover:bg-[#F1F5F7] border-[#E2E8F0] shadow-soft-sm'
                  }`}
                >
                  {/* Top: Pharmacy Name & Three-dot menu */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-base">🏥</span>
                        <h3 className="text-sm font-extrabold text-[#1E293B]">
                          {pharm.name || 'Nearby Pharmacy'}
                        </h3>
                        {idx === 0 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EBF4FD] text-[#0072D8]">
                            Nearest
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[#64748B] flex items-center gap-1">
                        <span>{pharm.address || 'Address not listed'}</span>
                      </p>

                      {item.matched_medicine && (
                        <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EBF4FD] text-[#0072D8] text-[11px] font-bold border border-[#BAE0FD]">
                          <Pill className="w-3.5 h-3.5 text-[#0072D8]" />
                          <span>{item.matched_medicine.name} {item.matched_medicine.strength}</span>
                          <span className="text-[#64748B] font-normal">• {item.matched_medicine.form}</span>
                          {item.matched_medicine.category && (
                            <span className="text-[10px] text-[#64748B] bg-white/80 px-1.5 py-0.5 rounded font-medium">
                              {item.matched_medicine.category}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <button className="text-[#64748B] hover:text-[#0072D8] p-1 rounded-md">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Distance & Availability Row */}
                  <div className="mt-3 flex items-center gap-2.5 text-xs font-semibold flex-wrap">
                    <span className="text-[#0072D8] font-bold flex items-center gap-1 bg-[#EBF4FD] px-2.5 py-1 rounded-lg border border-[#D0E2F9]">
                      <MapPin className="w-3.5 h-3.5 text-[#0072D8]" />
                      <span>Straight-line: {pharm.distance_km !== undefined ? `${pharm.distance_km} km away` : 'Nearby'}</span>
                    </span>

                    {item.road_distance_km && (
                      <span className="text-[#334155] font-medium flex items-center gap-1 bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#E2E8F0]">
                        <Navigation className="w-3.5 h-3.5 text-[#0072D8]" />
                        <span>Driving distance: <strong>{item.road_distance_km} km by road</strong> ({item.travel_time_mins || Math.round(item.road_distance_km * 2)} mins)</span>
                      </span>
                    )}

                    <div className="ml-auto">
                      {isReserved ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#EDE7F6] text-[#512DA8] font-bold text-[11px] flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Reserved
                        </span>
                      ) : isConfirmed ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#2E7D32] font-bold text-[11px] flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Confirmed
                        </span>
                      ) : isPending ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#D97706] font-bold text-[11px] flex items-center gap-1 animate-pulse">
                          <Clock className="w-3 h-3" /> Awaiting Confirmation
                        </span>
                      ) : (
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                          hasStock ? 'text-[#2E7D32]' : 'text-[#64748B]'
                        }`}>
                          <span className={`w-2 h-2 rounded-full ${hasStock ? 'bg-[#2E7D32]' : 'bg-[#94A3B8]'}`}></span>
                          <span>{hasStock ? `Available in Demo Inventory (${item.available_stock} ${item.unit || 'Units'})` : (item.status_label || 'Requires Confirmation')}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="mt-4 pt-3.5 border-t border-[#E2E8F0] flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectPharmacy(item);
                        }}
                        className="btn-saas-white px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#0072D8]" />
                        <span>View Details</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectPharmacy(item);
                        }}
                        className="btn-saas-white px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Navigation className="w-3.5 h-3.5 text-[#0072D8]" />
                        <span>Get Directions</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {isConfirmed && !isReserved && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (pharm.id) handleReserve(pharm.id, reqInfo.requestId);
                          }}
                          disabled={reservingId === pharm.id}
                          className="btn-teal-primary px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>{reservingId === pharm.id ? 'Reserving...' : 'Reserve for 15 Minutes'}</span>
                        </button>
                      )}

                      {!isConfirmed && !isReserved && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRequestConfirmation(item);
                          }}
                          disabled={requestingId === pharm.id || isPending}
                          className={`btn-teal-primary px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 ${
                            isPending ? 'opacity-70 cursor-not-allowed' : ''
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            {requestingId === pharm.id
                              ? 'Sending Request...'
                              : isPending
                              ? 'Waiting for Pharmacist...'
                              : 'Request Availability'}
                          </span>
                        </button>
                      )}

                      {isReserved && (
                        <span className="text-xs font-bold text-[#512DA8] bg-[#EDE7F6] px-3 py-1 rounded-full">
                          ✓ Ready for Pickup
                        </span>
                      )}
                    </div>
                  </div>

                </div>
              );
            })
          ) : (
            <div className="card-saas p-8 sm:p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#EBF4FD] text-[#0072D8] flex items-center justify-center mx-auto">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#1E293B]">
                No pharmacies found within {radius} km of your location.
              </h3>
              <p className="text-xs text-[#64748B] max-w-md mx-auto">
                No verified medical shops are within this distance. You can increase the search radius directly from the map control or choose a larger radius below.
              </p>
              <div className="pt-2 flex items-center justify-center gap-2 flex-wrap">
                {[1, 2, 3, 5, 10].filter(r => r > radius).map(r => (
                  <button
                    key={r}
                    onClick={() => handleRadiusChange(r)}
                    className="btn-saas-white px-3.5 py-1.5 text-xs font-semibold hover:border-[#0072D8]"
                  >
                    Search within {r} km
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Interactive Satellite Map */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 space-y-3">
            
            {/* Compact Route Summary Strip (Secondary Information) */}
            {selectedPharmacy && selectedPharmacy.road_distance_km && (
              <div className="flex items-center justify-between px-3.5 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] text-[#475569] shadow-xs animate-in fade-in">
                <div className="flex items-center gap-2 truncate">
                  <Navigation className="w-3.5 h-3.5 text-[#0072D8] flex-shrink-0" />
                  <span className="truncate">
                    Driving distance: <strong className="text-[#1E293B] font-bold">{selectedPharmacy.road_distance_km} km</strong> &nbsp;|&nbsp; Estimated time: <strong className="text-[#0072D8] font-bold">{selectedPharmacy.estimated_travel_time_mins || Math.round(selectedPharmacy.road_distance_km * 2)} min</strong>
                  </span>
                </div>
                <button
                  onClick={() => setSelectedPharmacy(null)}
                  className="text-[#94A3B8] hover:text-[#1E293B] text-xs font-bold ml-2 p-0.5 rounded hover:bg-white"
                  title="Clear route"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Interactive Satellite Leaflet Map Container */}
            <div className="card-saas p-1.5 h-[540px] lg:h-[620px] overflow-hidden shadow-soft">
              <ErrorBoundary fallback={
                <div className="h-full min-h-[440px] flex flex-col items-center justify-center p-6 text-center bg-[#F8FAFC]">
                  <AlertTriangle className="w-8 h-8 text-amber-500 mb-2" />
                  <h4 className="text-xs font-bold text-[#1E293B]">Interactive Map Temporarily Unavailable</h4>
                  <p className="text-[11px] text-[#64748B] mt-1 max-w-xs">You can still view verified stock and reserve medicines from the list on the left.</p>
                </div>
              }>
                <LeafletMap
                  patientLocation={userLocation}
                  searchRadius={radius}
                  onRadiusChange={handleRadiusChange}
                  demoLocation={selectedDemoLoc}
                  onSelectDemoLocation={handleSelectDemoLocation}
                  pharmacies={(results || []).map(r => ({
                    ...(r?.pharmacy || {}),
                    available_stock: r?.available_stock,
                    is_available: r?.is_available,
                  })).filter(p => p && p.id && typeof p.latitude === 'number' && typeof p.longitude === 'number')}
                  selectedPharmacy={selectedPharmacy}
                  routeGeometry={activeRouteGeometry}
                  onSelectPharmacy={(pharm) => {
                    if (!pharm) {
                      setSelectedPharmacy(null);
                      setActiveRouteGeometry(null);
                      return;
                    }
                    const match = (results || []).find(r => r?.pharmacy?.id === pharm.id);
                    if (match) {
                      handleSelectPharmacy(match);
                      document.getElementById(`pharmacy-card-${pharm.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                  }}
                  onGetDirections={(pharm) => {
                    if (!pharm) return;
                    const match = (results || []).find(r => r?.pharmacy?.id === pharm.id);
                    if (match) {
                      handleSelectPharmacy(match);
                      document.getElementById(`pharmacy-card-${pharm.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                  }}
                />
              </ErrorBoundary>
            </div>

            <div className="text-[11px] text-[#64748B] text-center font-medium">
              Turn-by-turn road route calculated live via OSRM routing engine.
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

export default MedicineFinderPage;
