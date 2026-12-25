import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const DEMO_ACCOUNTS = {
  patient: {
    email: 'patient@ayuva.demo',
    password: 'password123',
    label: 'Patient (Rahul Sharma)',
    name: 'Rahul Sharma',
    role: 'patient',
  },
  pharmacy1: {
    email: 'pharmacy1@ayuva.demo',
    password: 'password123',
    label: 'Pharmacy 1 (JAY BHAVANI CHEMIST)',
    name: 'Jay Bhavani Chemist',
    role: 'pharmacy',
  },
  pharmacy2: {
    email: 'pharmacy2@ayuva.demo',
    password: 'password123',
    label: 'Pharmacy 2 (Om Medical Chemist)',
    name: 'Om Medical Chemist',
    role: 'pharmacy',
  },
  admin: {
    email: 'admin@ayuva.demo',
    password: 'password123',
    label: 'Platform Admin',
    name: 'Ayuva Admin',
    role: 'admin',
  },
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('ayuva_user');
    if (!saved) return null;
    try {
      return JSON.parse(saved);
    } catch (e) {
      localStorage.removeItem('ayuva_user');
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('ayuva_token'));
  const [loading, setLoading] = useState(true);

  const DEFAULT_LOCATION = {
    lat: 18.9892,
    lon: 73.1275,
    address: 'Current Location',
    isGeoLocated: false,
    isDemoFallback: true,
    locationStatus: 'idle',
  };

  // User Location State - always initialized with valid coordinates
  const [userLocation, setUserLocation] = useState(() => {
    const savedLoc = localStorage.getItem('ayuva_user_location');
    if (savedLoc) {
      try {
        const parsed = JSON.parse(savedLoc);
        if (parsed && parsed.lat && parsed.lon) {
          return parsed;
        }
      } catch (e) {}
    }
    return DEFAULT_LOCATION;
  });

  const saveLocationState = (locData) => {
    setUserLocation(locData);
    try {
      localStorage.setItem('ayuva_user_location', JSON.stringify(locData));
    } catch (e) {}
  };

  const requestBrowserLocation = () => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        const fallback = {
          ...DEFAULT_LOCATION,
          locationStatus: 'error',
          errorMsg: 'Geolocation is not supported by your browser.',
        };
        saveLocationState(fallback);
        return resolve(fallback);
      }

      saveLocationState({ ...userLocation, locationStatus: 'detecting' });

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          let dispName = `Location (${lat.toFixed(4)}, ${lon.toFixed(4)})`;

          try {
            // Reverse geocode to get a readable area/city name
            const revRes = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=14&addressdetails=1`,
              { headers: { 'User-Agent': 'AyuvaHealthcareMVP/2.0' } }
            );
            if (revRes.ok) {
              const revData = await revRes.json();
              const addr = revData.address || {};
              const suburb = addr.suburb || addr.neighbourhood || addr.subdistrict || '';
              const city = addr.city || addr.town || addr.state_district || addr.state || '';
              if (suburb && city) dispName = `${suburb}, ${city}`;
              else if (city) dispName = city;
              else if (revData.display_name) dispName = revData.display_name.split(',').slice(0, 2).join(', ');
            }
          } catch (e) {
            console.warn('Reverse geocode failed:', e);
          }

          const resolved = {
            lat,
            lon,
            address: dispName,
            isGeoLocated: true,
            isDemoFallback: false,
            locationStatus: 'success',
          };
          saveLocationState(resolved);
          resolve(resolved);
        },
        (err) => {
          console.warn('Browser geolocation denied or error:', err.message);
          const fallbackState = {
            ...DEFAULT_LOCATION,
            locationStatus: 'denied',
            errorMsg: "Using standard search coordinates.",
          };
          saveLocationState(fallbackState);
          resolve(fallbackState);
        },
        { enableHighAccuracy: false, timeout: 5000, maximumAge: 60000 }
      );
    });
  };

  const setManualLocation = (lat, lon, address) => {
    const manualState = {
      lat: parseFloat(lat),
      lon: parseFloat(lon),
      address: address || `Selected Location (${lat}, ${lon})`,
      isGeoLocated: false,
      isDemoFallback: false,
      locationStatus: 'manual',
    };
    saveLocationState(manualState);
    return manualState;
  };

  const setDemoFallbackLocation = () => {
    const demoState = {
      lat: 18.9892,
      lon: 73.1275,
      address: 'Current Location',
      isGeoLocated: false,
      isDemoFallback: true,
      locationStatus: 'demo_fallback',
    };
    saveLocationState(demoState);
    return demoState;
  };

  useEffect(() => {
    // If we have no location yet, proactively detect browser location
    if (!userLocation.lat || !userLocation.lon) {
      requestBrowserLocation().catch(() => {});
    }

    // Check auth token
    const initAuth = async () => {
      const storedToken = localStorage.getItem('ayuva_token');
      if (storedToken) {
        try {
          const res = await authAPI.getMe();
          setUser(res.data);
          localStorage.setItem('ayuva_user', JSON.stringify(res.data));
        } catch (e) {
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await authAPI.login(email, password);
    const { access_token, user: userData } = res.data;
    localStorage.setItem('ayuva_token', access_token);
    localStorage.setItem('ayuva_user', JSON.stringify(userData));
    setToken(access_token);
    setUser(userData);
    return userData;
  };

  const register = async (formData) => {
    const res = await authAPI.register(formData);
    const { access_token, user: userData } = res.data;
    localStorage.setItem('ayuva_token', access_token);
    localStorage.setItem('ayuva_user', JSON.stringify(userData));
    setToken(access_token);
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('ayuva_token');
    localStorage.removeItem('ayuva_user');
    setToken(null);
    setUser(null);
  };

  const switchDemoPersona = async (personaKey) => {
    const creds = DEMO_ACCOUNTS[personaKey];
    if (creds) {
      return await login(creds.email, creds.password);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        userLocation,
        setUserLocation,
        requestBrowserLocation,
        setManualLocation,
        setDemoFallbackLocation,
        login,
        register,
        logout,
        switchDemoPersona,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
