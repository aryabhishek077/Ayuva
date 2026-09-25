import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, Crosshair, MapPin, Navigation, Sparkles, ChevronDown } from 'lucide-react';

export const LeafletMap = ({
  center,
  zoom = 14,
  patientLocation,
  pharmacies = [],
  selectedPharmacy,
  routeGeometry, // [[lon, lat], ...] from OSRM
  onSelectPharmacy,
  onGetDirections,
  searchRadius = 2.0,
  onRadiusChange,
  demoLocation = 'current',
  onSelectDemoLocation,
}) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const radiusCircleRef = useRef(null);
  const routeLayerRef = useRef(null);
  const markersLayerRef = useRef(null);
  const pharmacyMarkersRef = useRef({});

  // Map view style: 'satellite' (default) or 'standard'
  const [mapViewStyle, setMapViewStyle] = useState('satellite');
  const [radiusDropdownOpen, setRadiusDropdownOpen] = useState(false);
  const [isLegendOpen, setIsLegendOpen] = useState(false);

  // Validate coordinates: must be finite numbers within standard ranges
  const isValidCoord = (lat, lon) => {
    return (
      typeof lat === 'number' &&
      typeof lon === 'number' &&
      !isNaN(lat) &&
      !isNaN(lon) &&
      lat >= -90 &&
      lat <= 90 &&
      lon >= -180 &&
      lon <= 180
    );
  };

  const centerLat = Number(patientLocation?.lat ?? center?.[0] ?? 18.9892);
  const centerLon = Number(patientLocation?.lon ?? center?.[1] ?? 73.1275);
  const hasValidCenter = isValidCoord(centerLat, centerLon);

  // 1. Initialize Leaflet map instance only when valid coordinates exist
  useEffect(() => {
    if (!mapContainerRef.current || !hasValidCenter) return;

    if (!mapInstanceRef.current) {
      try {
        const map = L.map(mapContainerRef.current, {
          center: [centerLat, centerLon],
          zoom: zoom,
          zoomControl: false,
        });

        // Add zoom control in bottom-right corner
        L.control.zoom({ position: 'bottomright' }).addTo(map);

        mapInstanceRef.current = map;
        markersLayerRef.current = L.layerGroup().addTo(map);
      } catch (e) {
        console.warn('Leaflet map initialization notice:', e);
      }
    }

    return () => {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (e) {}
        mapInstanceRef.current = null;
      }
    };
  }, [hasValidCenter]);

  // 2. Switch Tile Layers (Satellite vs Standard)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    if (mapViewStyle === 'satellite') {
      // High-resolution Esri World Imagery (interactive satellite tiles)
      tileLayerRef.current = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Tiles &copy; Esri &mdash; Earthstar Geographics',
          maxZoom: 19,
        }
      ).addTo(map);
    } else {
      // Clean CartoDB Positron Standard Map
      tileLayerRef.current = L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
        {
          attribution: '&copy; OpenStreetMap &copy; CARTO',
          subdomains: 'abcd',
          maxZoom: 19,
        }
      ).addTo(map);
    }
  }, [mapViewStyle, hasValidCenter]);

  // 3. Render User Location, Search Radius Circle, and Pharmacy Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !markersLayerRef.current) return;

    const activeRadius = Number(searchRadius) || 2.0;

    // Clear previous markers
    markersLayerRef.current.clearLayers();
    pharmacyMarkersRef.current = {};

    // A. Search Radius Circle Visualization
    if (radiusCircleRef.current) {
      map.removeLayer(radiusCircleRef.current);
      radiusCircleRef.current = null;
    }

    const patientLat = Number(patientLocation?.lat);
    const patientLon = Number(patientLocation?.lon);

    if (isValidCoord(patientLat, patientLon)) {
      const radiusMeters = activeRadius * 1000;
      radiusCircleRef.current = L.circle([patientLat, patientLon], {
        radius: radiusMeters,
        color: '#0072D8',
        weight: 1.5,
        dashArray: '4, 6',
        fillColor: '#0072D8',
        fillOpacity: 0.04,
      }).addTo(map);

      // B. Primary Blue User Location Marker with pulse
      const patientIcon = L.divIcon({
        className: 'ayuva-patient-marker',
        html: `
          <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 44px; height: 44px;">
            <div style="position: absolute; width: 44px; height: 44px; border-radius: 50%; background-color: rgba(0, 114, 216, 0.35); animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
            <div style="position: relative; width: 28px; height: 28px; border-radius: 50%; background: #0072D8; border: 3px solid #FFFFFF; box-shadow: 0 4px 14px rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: center; color: white; font-size: 9px; font-weight: 900; letter-spacing: -0.5px;">
              YOU
            </div>
          </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });

      const patientMarker = L.marker([patientLat, patientLon], { icon: patientIcon });
      patientMarker.bindPopup(`
        <div style="font-family: inherit; padding: 6px 2px; text-align: center;">
          <div style="font-size: 11px; font-weight: 800; color: #0072D8; text-transform: uppercase; letter-spacing: 0.5px;">
            Your Location
          </div>
          <div style="color: #1E293B; font-size: 12px; font-weight: 700; margin-top: 2px;">
            ${patientLocation.address || 'Current Coordinates'}
          </div>
          <div style="color: #64748B; font-size: 10px; margin-top: 4px; padding: 2px 6px; background: #EEF2F3; border-radius: 6px; display: inline-block;">
            ${activeRadius} km Radius Filter Active
          </div>
        </div>
      `);
      markersLayerRef.current.addLayer(patientMarker);
    }

    // C. Clean White Pharmacy Markers with Primary Blue Medical Icon
    const calcDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371.0;
      const dLat = (lat2 - lat1) * Math.PI / 180.0;
      const dLon = (lon2 - lon1) * Math.PI / 180.0;
      const a = Math.sin(dLat / 2.0) ** 2 +
                Math.cos(lat1 * Math.PI / 180.0) * Math.cos(lat2 * Math.PI / 180.0) * (Math.sin(dLon / 2.0) ** 2);
      return Math.round(R * 2.0 * Math.atan2(Math.sqrt(a), Math.sqrt(1.0 - a)) * 100) / 100;
    };

    // Strict filter: only show pharmacies with valid numeric coordinates within radius
    const visiblePharmacies = (pharmacies || []).filter((pharm) => {
      if (!pharm || typeof pharm.latitude !== 'number' || typeof pharm.longitude !== 'number' || isNaN(pharm.latitude) || isNaN(pharm.longitude)) {
        return false;
      }
      let dist = pharm.distance_km;
      if ((dist === undefined || dist === null) && isValidCoord(patientLat, patientLon)) {
        dist = calcDistance(patientLat, patientLon, pharm.latitude, pharm.longitude);
      }
      return dist !== undefined && dist !== null ? dist <= activeRadius : true;
    });

    visiblePharmacies.forEach((pharm) => {
      const isSelected = selectedPharmacy && selectedPharmacy.id === pharm.id;
      const isAvailable = (pharm.available_stock !== undefined && pharm.available_stock > 0) || pharm.is_available;

      const markerBg = isSelected ? '#0072D8' : '#FFFFFF';
      const iconColor = isSelected ? '#FFFFFF' : '#0072D8';
      const borderColor = isSelected ? '#FFFFFF' : '#0072D8';
      const badgeSize = isSelected ? 36 : 30;

      const pharmIcon = L.divIcon({
        className: 'ayuva-pharmacy-marker',
        html: `
          <div style="display: flex; flex-direction: column; align-items: center; cursor: pointer; filter: drop-shadow(0 4px 10px rgba(0,0,0,0.3));">
            <div style="
              width: ${badgeSize}px;
              height: ${badgeSize}px;
              border-radius: 12px;
              background-color: ${markerBg};
              border: ${isSelected ? '3px solid #FFFFFF' : '2px solid #0072D8'};
              display: flex;
              align-items: center;
              justify-content: center;
              color: ${iconColor};
              font-size: 15px;
              font-weight: 900;
              transform: ${isSelected ? 'scale(1.15)' : 'scale(1)'};
              transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
              box-shadow: ${isSelected ? '0 0 16px rgba(0, 114, 216, 0.9)' : 'none'};
            ">
              +
            </div>
            <div style="
              width: 0;
              height: 0;
              border-left: 5px solid transparent;
              border-right: 5px solid transparent;
              border-top: 6px solid ${isSelected ? '#FFFFFF' : '#0072D8'};
              margin-top: -1px;
            "></div>
          </div>
        `,
        iconSize: [badgeSize, badgeSize + 6],
        iconAnchor: [badgeSize / 2, badgeSize + 6],
      });

      const pharmMarker = L.marker([pharm.latitude, pharm.longitude], { icon: pharmIcon });

      // Click on Marker -> Selects Pharmacy & Synchronizes Card
      pharmMarker.on('click', () => {
        if (onSelectPharmacy) {
          onSelectPharmacy(pharm);
        }
      });

      // Information Popup
      const statusText = isAvailable
        ? `<span style="color: #059669; font-weight: 800; background: #ECFDF5; padding: 2px 8px; border-radius: 8px; border: 1px solid #A7F3D0;">✓ In Demo Stock (${pharm.available_stock !== undefined ? `${pharm.available_stock} available` : 'Available'})</span>`
        : `<span style="color: #D97706; font-weight: 800; background: #FFFBEB; padding: 2px 8px; border-radius: 8px; border: 1px solid #FDE68A;">⏳ Requires Confirmation</span>`;

      const straightDist = pharm.distance_km !== undefined ? `${pharm.distance_km} km away` : 'Nearby';
      const drivingDist = pharm.road_distance_km
        ? `${pharm.road_distance_km} km by road (${pharm.estimated_travel_time_mins || Math.round(pharm.road_distance_km * 2)} mins)`
        : null;

      pharmMarker.bindPopup(`
        <div style="font-family: inherit; min-width: 200px; padding: 4px 2px;">
          <div style="font-weight: 800; font-size: 13px; color: #1E293B; line-height: 1.3;">
            ${pharm.name}
          </div>
          <div style="color: #64748B; font-size: 11px; margin: 3px 0 6px 0; line-height: 1.2;">
            ${pharm.address || ''}
          </div>

          <div style="display: flex; flex-direction: column; gap: 2px; margin-bottom: 6px; font-size: 11px;">
            <span style="color: #0072D8; font-weight: 700;">📍 Straight-line: ${straightDist}</span>
            ${drivingDist ? `<span style="color: #1E293B; font-weight: 600;">🚗 Driving: ${drivingDist}</span>` : ''}
          </div>

          <div style="margin-bottom: 8px; font-size: 11px;">
            ${statusText}
          </div>

          <button
            id="popup-directions-btn-${pharm.id}"
            style="
              width: 100%;
              padding: 7px 12px;
              background-color: #0072D8;
              color: white;
              border: none;
              border-radius: 9999px;
              font-size: 11px;
              font-weight: 700;
              cursor: pointer;
              box-shadow: 0 2px 8px rgba(0, 114, 216, 0.3);
            "
          >
            Get Directions
          </button>
        </div>
      `);

      pharmMarker.on('popupopen', () => {
        const btn = document.getElementById(`popup-directions-btn-${pharm.id}`);
        if (btn) {
          btn.onclick = () => {
            if (onGetDirections) onGetDirections(pharm);
            else if (onSelectPharmacy) onSelectPharmacy(pharm);
          };
        }
      });

      markersLayerRef.current.addLayer(pharmMarker);
      pharmacyMarkersRef.current[pharm.id] = pharmMarker;
    });

    // D. OSRM Road Route Geometry Polyline (Primary Blue)
    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }

    try {
      if (Array.isArray(routeGeometry) && routeGeometry.length > 1) {
        const validPoints = routeGeometry.filter(
          (c) => Array.isArray(c) && c.length >= 2 && typeof c[0] === 'number' && typeof c[1] === 'number' && !isNaN(c[0]) && !isNaN(c[1])
        );

        if (validPoints.length > 1) {
          const latLngs = validPoints.map((coord) => [coord[1], coord[0]]);

          const glowLine = L.polyline(latLngs, {
            color: '#BAE0FD',
            weight: 8,
            opacity: 0.6,
            lineCap: 'round',
            lineJoin: 'round',
          });

          const mainLine = L.polyline(latLngs, {
            color: '#0072D8',
            weight: 4,
            opacity: 0.95,
            lineCap: 'round',
            lineJoin: 'round',
          });

          const routeGroup = L.layerGroup([glowLine, mainLine]).addTo(map);
          routeLayerRef.current = routeGroup;

          map.fitBounds(mainLine.getBounds(), { padding: [40, 40] });
        }
      } else if (selectedPharmacy && isValidCoord(selectedPharmacy.latitude, selectedPharmacy.longitude) && pharmacyMarkersRef.current[selectedPharmacy.id]) {
        map.setView([selectedPharmacy.latitude, selectedPharmacy.longitude], 15, { animate: true });
        pharmacyMarkersRef.current[selectedPharmacy.id]?.openPopup();
      } else if (isValidCoord(patientLat, patientLon)) {
        map.setView([patientLat, patientLon], 14, { animate: true });
      }
    } catch (e) {
      console.warn('Leaflet view update error:', e);
    }

  }, [patientLocation, pharmacies, selectedPharmacy, routeGeometry, searchRadius]);

  // Recenter helper
  const handleRecenter = () => {
    const map = mapInstanceRef.current;
    const pLat = Number(patientLocation?.lat);
    const pLon = Number(patientLocation?.lon);
    if (map && isValidCoord(pLat, pLon)) {
      try {
        map.flyTo([pLat, pLon], 14, { duration: 1.2 });
      } catch (e) {}
    }
  };

  if (!hasValidCenter) {
    return (
      <div className="relative w-full h-full min-h-[440px] rounded-3xl overflow-hidden border border-[#E2E8F0] shadow-soft bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-full bg-[#EBF4FD] text-[#0072D8] flex items-center justify-center mb-3">
          <MapPin className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-[#1E293B]">Waiting for coordinates...</h4>
        <p className="text-xs text-[#64748B] mt-1 max-w-xs">Interactive map activates as soon as location coordinates are confirmed.</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full min-h-[440px] rounded-3xl overflow-hidden border border-[#E2E8F0] shadow-soft bg-[#F8FAFC]">
      {/* Map DOM Canvas */}
      <div ref={mapContainerRef} className="w-full h-full min-h-[440px]" />

      {/* TOP LEFT: Satellite / Standard Toggle + Compact Radius Selector */}
      <div className="absolute top-3 left-3 z-[1000] flex items-center gap-1.5 sm:gap-2">
        
        {/* Toggle: Satellite vs Standard */}
        <div className="bg-white/95 backdrop-blur-md p-1 rounded-full shadow-md border border-[#E2E8F0] flex items-center gap-0.5 text-xs font-semibold">
          <button
            onClick={() => setMapViewStyle('satellite')}
            className={`px-2.5 sm:px-3 py-1 rounded-full transition-all flex items-center gap-1 text-[11px] sm:text-xs ${
              mapViewStyle === 'satellite'
                ? 'bg-[#0072D8] text-white shadow-xs font-bold'
                : 'text-[#1E293B] hover:text-[#0072D8]'
            }`}
          >
            <span>🛰️</span>
            <span className="hidden sm:inline">Satellite</span>
            <span className="sm:hidden">Sat</span>
          </button>
          <button
            onClick={() => setMapViewStyle('standard')}
            className={`px-2.5 sm:px-3 py-1 rounded-full transition-all flex items-center gap-1 text-[11px] sm:text-xs ${
              mapViewStyle === 'standard'
                ? 'bg-[#0072D8] text-white shadow-xs font-bold'
                : 'text-[#1E293B] hover:text-[#0072D8]'
            }`}
          >
            <span>🗺️</span>
            <span className="hidden sm:inline">Standard</span>
            <span className="sm:hidden">Map</span>
          </button>
        </div>

        {/* Compact Radius Selector: [ Radius: 2 km ▼ ] */}
        <div className="relative">
          <button
            onClick={() => setRadiusDropdownOpen(!radiusDropdownOpen)}
            className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full shadow-md border border-[#E2E8F0] hover:border-[#0072D8] flex items-center gap-1 text-[11px] sm:text-xs font-bold text-[#1E293B] transition-all hover:bg-white"
            title="Change search radius"
          >
            <span className="text-[#64748B] font-medium hidden xs:inline">Radius:</span>
            <span className="text-[#0072D8] font-extrabold">{searchRadius} km</span>
            <ChevronDown className="w-3 h-3 text-[#64748B]" />
          </button>

          {radiusDropdownOpen && (
            <div className="absolute left-0 mt-1.5 w-32 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-[#E2E8F0] p-1 z-[1100] animate-in fade-in slide-in-from-top-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] px-2.5 py-1">
                Select Radius
              </div>
              {[1, 2, 3, 5, 10].map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    if (onRadiusChange) onRadiusChange(r);
                    setRadiusDropdownOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between font-semibold transition-colors ${
                    searchRadius === r
                      ? 'bg-[#0072D8] text-white font-bold'
                      : 'text-[#1E293B] hover:bg-[#F1F5F9]'
                  }`}
                >
                  <span>{r} km</span>
                  {searchRadius === r && <span className="text-white text-xs font-bold">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* TOP RIGHT: Current Location Button */}
      <div className="absolute top-3 right-3 z-[1000]">
        <button
          onClick={handleRecenter}
          className="bg-white/95 backdrop-blur-md p-2 sm:px-3 sm:py-1.5 rounded-full shadow-md border border-[#E2E8F0] hover:border-[#0072D8] text-xs font-bold text-[#1E293B] flex items-center gap-1.5 transition-all hover:bg-white"
          title="Recenter on your location"
        >
          <Crosshair className="w-3.5 h-3.5 text-[#0072D8]" />
          <span className="hidden sm:inline">Current Location</span>
        </button>
      </div>

      {/* BOTTOM LEFT: Small Collapsible Legend (Collapsed by default, hidden when mobile sheet is open) */}
      <div className={`absolute bottom-3 left-3 z-[1000] ${selectedPharmacy ? 'hidden sm:block' : 'block'}`}>
        {!isLegendOpen ? (
          <button
            onClick={() => setIsLegendOpen(true)}
            className="bg-white/95 backdrop-blur-md px-2.5 py-1.5 rounded-full shadow-md border border-[#E2E8F0] hover:border-[#0072D8] text-[11px] font-bold text-[#64748B] hover:text-[#0072D8] flex items-center gap-1.5 transition-all hover:bg-white"
            title="Open Map Legend"
          >
            <Layers className="w-3 h-3 text-[#0072D8]" />
            <span>Legend</span>
          </button>
        ) : (
          <div className="bg-white/95 backdrop-blur-md p-2.5 rounded-2xl shadow-xl border border-[#E2E8F0] text-[11px] text-[#1E293B] flex flex-col gap-1.5 max-w-[200px] animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between pb-1 border-b border-[#E2E8F0] mb-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">Map Legend</span>
              <button
                onClick={() => setIsLegendOpen(false)}
                className="text-[#94A3B8] hover:text-[#1E293B] text-xs font-bold px-1"
                title="Collapse legend"
              >
                ✕
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0072D8]"></span>
              <span className="font-semibold">Your Location</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-md border-2 border-[#0072D8] bg-white text-[8px] font-black flex items-center justify-center text-[#0072D8]">+</span>
              <span className="font-medium">Pharmacy</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-1 bg-[#0072D8] rounded"></span>
              <span className="font-medium">Driving Route</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-[#0072D8] font-bold pt-1 border-t border-[#E2E8F0]">
              <span>⭕ {searchRadius} km radius</span>
            </div>
          </div>
        )}
      </div>

      {/* COMPACT FLOATING PHARMACY INFO CARD (Bottom Sheet < 25% of map height) */}
      {selectedPharmacy && (
        <div className="absolute bottom-3 left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-[86%] sm:max-w-md z-[1000] bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-[#E2E8F0] p-3 animate-in slide-in-from-bottom-2">
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-xs sm:text-sm font-bold text-[#1E293B] truncate">
                  {selectedPharmacy.name}
                </h4>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  selectedPharmacy.is_available
                    ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
                    : 'bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A]'
                }`}>
                  {selectedPharmacy.is_available
                    ? `In Stock (${selectedPharmacy.available_stock !== undefined ? `${selectedPharmacy.available_stock} units` : 'Available'})`
                    : 'Confirmation Required'}
                </span>
              </div>

              {/* Distance Clarity */}
              <div className="mt-1 flex items-center gap-2.5 text-[11px] text-[#64748B] flex-wrap">
                <span className="font-bold text-[#0072D8] flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#0072D8]" />
                  <span>Straight-line: {selectedPharmacy.distance_km || 0} km away</span>
                </span>
                {selectedPharmacy.road_distance_km && (
                  <span className="text-[#1E293B] font-medium flex items-center gap-1">
                    <Navigation className="w-3 h-3 text-[#0072D8]" />
                    <span>Driving: {selectedPharmacy.road_distance_km} km by road</span>
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                onClick={() => {
                  if (onGetDirections) onGetDirections(selectedPharmacy);
                  else if (onSelectPharmacy) onSelectPharmacy(selectedPharmacy);
                }}
                className="btn-teal-primary px-3 py-1.5 text-xs font-bold flex items-center gap-1 shadow-xs"
              >
                <Navigation className="w-3 h-3" />
                <span className="hidden sm:inline">Get Directions</span>
                <span className="sm:hidden">Route</span>
              </button>
              <button
                onClick={() => onSelectPharmacy?.(null)}
                className="text-[#94A3B8] hover:text-[#1E293B] p-1 rounded-lg"
                title="Close card"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default LeafletMap;
