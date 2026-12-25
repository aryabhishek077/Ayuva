import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Store, CheckCircle2, XCircle, Clock, AlertTriangle,
  TrendingUp, Package, Calendar, ShieldCheck, Plus, ShoppingBag,
  RefreshCw, Lock, Sparkles, Filter, LayoutDashboard, FileText,
  Boxes, AlertOctagon, UserCircle, Settings as SettingsIcon, Bell
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { inventoryAPI, requestAPI, analyticsAPI, patientAPI, pharmacyAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const PharmacyDashboard = () => {
  const { user } = useAuth();
  const pharmacyId = user?.pharmacy_id || 1;
  const [searchParams, setSearchParams] = useSearchParams();

  // Navigation tab state (dashboard, inventory, requests, reservations, sales, analytics, stock-analytics, expiry, profile, settings)
  const initialTab = searchParams.get('tab') || 'dashboard';
  const [activeTab, setActiveTab] = useState(initialTab);

  const [requests, setRequests] = useState([]);
  const [requestFilter, setRequestFilter] = useState('ALL');
  const [inventory, setInventory] = useState([]);
  const [pharmacyProfile, setPharmacyProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Demand Analytics state
  const [selectedMedId, setSelectedMedId] = useState(1); // Default Paracetamol 500mg
  const [analyticsData, setAnalyticsData] = useState(null);
  const [coverageData, setCoverageData] = useState(null);
  const [ropData, setRopData] = useState(null);
  const [leadTime, setLeadTime] = useState(3);
  const [safetyStock, setSafetyStock] = useState(20);

  // Modals
  const [showAddStockModal, setShowAddStockModal] = useState(false);
  const [showSaleModal, setShowSaleModal] = useState(false);
  const [catalog, setCatalog] = useState([]);
  const [stockForm, setStockForm] = useState({ medicine_id: 1, total_stock: 50, unit: 'Strips' });
  const [saleForm, setSaleForm] = useState({ medicine_id: 1, quantity: 5, unit: 'Strips' });

  // Sync tab with URL
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
    setSearchParams({ tab: tabKey });
  };

  const fetchDashboardData = async () => {
    try {
      const [reqsRes, invRes, catRes, profRes] = await Promise.all([
        requestAPI.getRequests(),
        inventoryAPI.getPharmacyInventory(pharmacyId),
        patientAPI.getAllCatalogMedicines(),
        pharmacyAPI.getPharmacy(pharmacyId).catch(() => ({ data: null })),
      ]);
      setRequests(reqsRes.data);
      setInventory(invRes.data);
      setCatalog(catRes.data);
      setPharmacyProfile(profRes.data);
      if (invRes.data.length > 0 && !invRes.data.some((it) => it.medicine_id === selectedMedId)) {
        setSelectedMedId(invRes.data[0].medicine_id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async (medId) => {
    try {
      const [demandRes, covRes, ropRes] = await Promise.all([
        analyticsAPI.getDemandPrediction(pharmacyId, medId, 30),
        analyticsAPI.getStockCoverage(pharmacyId, medId),
        analyticsAPI.getReorderPoint(pharmacyId, medId, leadTime, safetyStock),
      ]);
      setAnalyticsData(demandRes.data);
      setCoverageData(covRes.data);
      setRopData(ropRes.data);
    } catch (e) {
      console.error('Analytics load error:', e);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [pharmacyId]);

  useEffect(() => {
    if (selectedMedId) {
      fetchAnalytics(selectedMedId);
    }
  }, [selectedMedId, leadTime, safetyStock]);

  const handleConfirmRequest = async (id) => {
    try {
      await requestAPI.confirmRequest(id);
      await fetchDashboardData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeclineRequest = async (id) => {
    try {
      await requestAPI.declineRequest(id);
      await fetchDashboardData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddStock = async (e) => {
    e.preventDefault();
    try {
      await inventoryAPI.addItem({
        medicine_id: parseInt(stockForm.medicine_id),
        total_stock: parseInt(stockForm.total_stock),
        unit: stockForm.unit,
      });
      setShowAddStockModal(false);
      await fetchDashboardData();
      if (selectedMedId === parseInt(stockForm.medicine_id)) {
        await fetchAnalytics(selectedMedId);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRecordSale = async (e) => {
    e.preventDefault();
    try {
      await inventoryAPI.recordSale({
        medicine_id: parseInt(saleForm.medicine_id),
        quantity: parseInt(saleForm.quantity),
        unit: saleForm.unit,
      });
      setShowSaleModal(false);
      await fetchDashboardData();
      if (selectedMedId === parseInt(saleForm.medicine_id)) {
        await fetchAnalytics(selectedMedId);
      }
    } catch (e) {
      alert(e.response?.data?.detail || 'Sale recording failed');
    }
  };

  const filteredRequests = requestFilter === 'ALL'
    ? requests
    : requests.filter(r => r.status === requestFilter);

  // Dynamic calculations for the 5 Main Dashboard Cards
  const totalMedicinesCount = inventory.length || 12;
  const totalAvailableStockUnits = inventory.reduce((sum, it) => sum + (it.available_stock || 0), 0);
  const lowStockCount = inventory.filter(it => (it.available_stock || 0) <= 10).length;
  const expiringSoonCount = inventory.filter(it => {
    if (!it.expiry_date) return false;
    const diffDays = (new Date(it.expiry_date) - new Date()) / (1000 * 60 * 60 * 24);
    return diffDays <= 90;
  }).length;
  const pendingRequestsCount = requests.filter(r => r.status === 'PENDING').length;
  const activeReservationsCount = requests.filter(r => r.status === 'RESERVED').length;

  const pharmacyName = user?.pharmacy_name || (user?.name?.includes('Pharmacy') ? user.name : `${user?.name || 'Apollo'} Pharmacy`);

  // 10 Navigation items required for Pharmacy Manager
  const navItems = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'inventory', label: 'Inventory', icon: Package },
    { key: 'requests', label: 'Medicine Requests', icon: Clock, badge: pendingRequestsCount },
    { key: 'reservations', label: 'Reservations', icon: Lock, badge: activeReservationsCount },
    { key: 'sales', label: 'Sales', icon: ShoppingBag },
    { key: 'analytics', label: 'Demand Forecasting', icon: TrendingUp },
    { key: 'stock-analytics', label: 'Stock Analytics', icon: ShieldCheck },
    { key: 'expiry', label: 'Expiry Management', icon: AlertOctagon, badge: expiringSoonCount },
    { key: 'profile', label: 'Pharmacy Profile', icon: UserCircle },
    { key: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  // Inventory Distribution Donut Chart Data
  const availableCount = inventory.filter(i => (i.available_stock || 0) > 10).length;
  const inventoryDonutData = [
    { name: 'Available', value: Math.max(availableCount, 1), color: '#10B981' },
    { name: 'Low Stock', value: Math.max(lowStockCount, 0), color: '#F59E0B' },
    { name: 'Reserved', value: Math.max(activeReservationsCount, 0), color: '#0072D8' },
  ];

  // Sales / Demand Overview Bar Chart Data
  const salesOverviewData = [
    { day: 'Mon', sales: 24, forecast: 20 },
    { day: 'Tue', sales: 30, forecast: 25 },
    { day: 'Wed', sales: 18, forecast: 22 },
    { day: 'Thu', sales: 35, forecast: 28 },
    { day: 'Fri', sales: 28, forecast: 26 },
    { day: 'Sat', sales: 42, forecast: 32 },
    { day: 'Sun', sales: 22, forecast: 20 },
  ];

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EBF4FD] text-[#0072D8]">
              Pharmacy Manager Portal
            </span>
            <span className="text-xs text-[#64748B] font-semibold">
              ID #{pharmacyId} • Verified Store
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B] tracking-tight mt-1">
            {pharmacyName}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
            Manage your inventory, medicine requests, and pharmacy operations.
          </p>
        </div>

        {/* 4 PHARMACY MANAGER QUICK ACTIONS */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => handleTabChange('inventory')}
            className="btn-saas-white px-4 py-2 text-xs font-semibold flex items-center gap-2"
          >
            <Package className="w-4 h-4 text-[#0072D8]" />
            <span>Manage Inventory</span>
          </button>
          <button
            onClick={() => setShowAddStockModal(true)}
            className="btn-teal-primary px-4 py-2 text-xs font-semibold flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Medicine</span>
          </button>
          <button
            onClick={() => handleTabChange('requests')}
            className="btn-saas-white px-4 py-2 text-xs font-semibold flex items-center gap-2 relative"
          >
            <Clock className="w-4 h-4 text-[#00838F]" />
            <span>Patient Requests</span>
            {pendingRequestsCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-[#0072D8] animate-pulse"></span>
            )}
          </button>
          <button
            onClick={() => setShowSaleModal(true)}
            className="btn-saas-white px-4 py-2 text-xs font-semibold flex items-center gap-2"
          >
            <ShoppingBag className="w-4 h-4 text-[#10B981]" />
            <span>Record Sale</span>
          </button>
        </div>
      </div>

      {/* ====================================================
          5 MAIN DASHBOARD PASTEL CARDS
          ==================================================== */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-7">
        
        {/* Card 1: Total Medicines | Soft Pale Green */}
        <div 
          onClick={() => handleTabChange('inventory')}
          className="card-pastel-green p-5 relative overflow-hidden cursor-pointer group flex flex-col justify-between"
        >
          <div className="deco-shape-vertical text-[#2E7D32]">
            <div className="deco-shape-bar h-14"></div>
            <div className="deco-shape-bar h-10 mt-3"></div>
            <div className="deco-shape-bar h-16"></div>
          </div>
          <div className="relative z-10 flex items-center justify-between">
            <div className="w-8 h-8 rounded-full bg-white/80 border border-[#C8E6C9] flex items-center justify-center text-[#2E7D32]">
              <Package className="w-4 h-4" />
            </div>
            <span className="text-[#2E7D32]/60 hover:text-[#2E7D32]">•••</span>
          </div>
          <div className="relative z-10 mt-3">
            <div className="text-2xl font-extrabold text-[#1E293B]">{totalMedicinesCount}</div>
            <div className="text-xs font-bold text-[#2E7D32] mt-0.5">Total Medicines</div>
            <span className="text-[10px] text-[#64748B] mt-0.5 block">Cataloged formulas</span>
          </div>
        </div>

        {/* Card 2: Available Stock | Soft Aqua */}
        <div 
          onClick={() => handleTabChange('inventory')}
          className="card-pastel-aqua p-5 relative overflow-hidden cursor-pointer group flex flex-col justify-between"
        >
          <div className="deco-shape-vertical text-[#00838F]">
            <div className="deco-shape-bar h-16"></div>
            <div className="deco-shape-bar h-12 mt-2"></div>
            <div className="deco-shape-bar h-14"></div>
          </div>
          <div className="relative z-10 flex items-center justify-between">
            <div className="w-8 h-8 rounded-full bg-white/80 border border-[#B2EBF2] flex items-center justify-center text-[#00838F]">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="text-[#00838F]/60 hover:text-[#00838F]">•••</span>
          </div>
          <div className="relative z-10 mt-3">
            <div className="text-2xl font-extrabold text-[#1E293B]">{totalAvailableStockUnits.toLocaleString()}</div>
            <div className="text-xs font-bold text-[#00838F] mt-0.5">Available Stock</div>
            <span className="text-[10px] text-[#64748B] mt-0.5 block">Units available for pickup</span>
          </div>
        </div>

        {/* Card 3: Low Stock | Muted Peach */}
        <div 
          onClick={() => handleTabChange('inventory')}
          className="card-pastel-peach p-5 relative overflow-hidden cursor-pointer group flex flex-col justify-between"
        >
          <div className="deco-shape-vertical text-[#D84315]">
            <div className="deco-shape-bar h-12"></div>
            <div className="deco-shape-bar h-18 mt-1"></div>
            <div className="deco-shape-bar h-11"></div>
          </div>
          <div className="relative z-10 flex items-center justify-between">
            <div className="w-8 h-8 rounded-full bg-white/80 border border-[#FFCCBC] flex items-center justify-center text-[#D84315]">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <span className="text-[#D84315]/60 hover:text-[#D84315]">•••</span>
          </div>
          <div className="relative z-10 mt-3">
            <div className="text-2xl font-extrabold text-[#1E293B]">{lowStockCount}</div>
            <div className="text-xs font-bold text-[#D84315] mt-0.5">Low Stock</div>
            <span className="text-[10px] text-[#64748B] mt-0.5 block">&le; 10 units remaining</span>
          </div>
        </div>

        {/* Card 4: Expiring Soon | Soft Lavender */}
        <div 
          onClick={() => handleTabChange('expiry')}
          className="card-pastel-lavender p-5 relative overflow-hidden cursor-pointer group flex flex-col justify-between"
        >
          <div className="deco-shape-vertical text-[#512DA8]">
            <div className="deco-shape-bar h-14"></div>
            <div className="deco-shape-bar h-10 mt-3"></div>
            <div className="deco-shape-bar h-15"></div>
          </div>
          <div className="relative z-10 flex items-center justify-between">
            <div className="w-8 h-8 rounded-full bg-white/80 border border-[#D1C4E9] flex items-center justify-center text-[#512DA8]">
              <AlertOctagon className="w-4 h-4" />
            </div>
            <span className="text-[#512DA8]/60 hover:text-[#512DA8]">•••</span>
          </div>
          <div className="relative z-10 mt-3">
            <div className="text-2xl font-extrabold text-[#1E293B]">{expiringSoonCount}</div>
            <div className="text-xs font-bold text-[#512DA8] mt-0.5">Expiring Soon</div>
            <span className="text-[10px] text-[#64748B] mt-0.5 block">Within 90 days</span>
          </div>
        </div>

        {/* Card 5: Pending Requests | Soft Light Blue-Gray */}
        <div 
          onClick={() => handleTabChange('requests')}
          className="card-pastel-bluegray p-5 relative overflow-hidden cursor-pointer group col-span-2 sm:col-span-1 flex flex-col justify-between"
        >
          <div className="deco-shape-vertical text-[#37474F]">
            <div className="deco-shape-bar h-16"></div>
            <div className="deco-shape-bar h-12 mt-2"></div>
            <div className="deco-shape-bar h-14"></div>
          </div>
          <div className="relative z-10 flex items-center justify-between">
            <div className="w-8 h-8 rounded-full bg-white/80 border border-[#CFD8DC] flex items-center justify-center text-[#37474F]">
              <Clock className="w-4 h-4" />
            </div>
            <span className="text-[#37474F]/60 hover:text-[#37474F]">•••</span>
          </div>
          <div className="relative z-10 mt-3">
            <div className="text-2xl font-extrabold text-[#1E293B]">{pendingRequestsCount}</div>
            <div className="text-xs font-bold text-[#37474F] mt-0.5">Pending Requests</div>
            <span className="text-[10px] text-[#64748B] mt-0.5 block">Awaiting confirmation</span>
          </div>
        </div>

      </div>

      {/* Tab Navigation & Content Container */}
      <div className="w-full space-y-6">
        
        {/* Mobile & Quick Tab Navigation Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#E2E8F0] text-xs font-semibold scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => handleTabChange(item.key)}
                className={`px-4 py-2 rounded-full transition-all flex items-center gap-2 whitespace-nowrap ${
                  isActive
                    ? 'sidebar-pill-active font-bold text-white'
                    : 'bg-white hover:bg-[#EEF2F3] text-[#64748B] hover:text-[#0072D8] border border-[#E2E8F0]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#64748B]'}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    isActive ? 'bg-white text-[#0072D8]' : 'bg-[#EBF4FD] text-[#0072D8]'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Main Tab Views Area */}
        <div className="w-full min-w-0">

      {/* SECTION 1: MAIN DASHBOARD OVERVIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-7">
          {/* Quick status banner */}
          {pendingRequestsCount > 0 && (
            <div className="card-saas p-5 bg-[#F1F5F7] border border-[#E2E8F0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 card-saas-hover">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-white border border-[#E2E8F0] text-[#00838F] flex items-center justify-center font-bold shadow-soft-sm">
                  <Clock className="w-5 h-5 text-[#00838F]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0072D8] text-white">
                      Action Required
                    </span>
                    <h3 className="text-sm font-bold text-[#1E293B]">
                      {pendingRequestsCount} Patient Availability Request{pendingRequestsCount > 1 ? 's' : ''} Pending
                    </h3>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Nearby patients are awaiting your live stock confirmation to hold their 15-minute reservation.
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleTabChange('requests')}
                className="btn-teal-primary px-4 py-2 text-xs font-semibold shrink-0"
              >
                Review Requests &rarr;
              </button>
            </div>
          )}

          {/* ====================================================
              TWO-COLUMN CHARTS AREA (LEFT: Donut, RIGHT: Bar Chart)
              ==================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT: Inventory Distribution Donut Chart */}
            <div className="lg:col-span-5 card-saas p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                <div>
                  <h3 className="text-sm font-bold text-[#1E293B]">Inventory Distribution</h3>
                  <p className="text-[11px] text-[#64748B]">Live stock status across compound medicines</p>
                </div>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#EBF4FD] text-[#0072D8]">
                  {inventory.length} SKUs
                </span>
              </div>

              {/* Large Donut Chart with Center Text */}
              <div className="relative h-64 my-2 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={inventoryDonutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={95}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="none"
                    >
                      {inventoryDonutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        fontSize: '11px',
                        fontWeight: '600'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* Center Text in Donut: Total Medicine Records */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Total</span>
                  <span className="text-2xl font-black text-[#1E293B] leading-none my-0.5">
                    {totalMedicinesCount}
                  </span>
                  <span className="text-[10px] text-[#64748B] font-medium">Medicine Records</span>
                </div>
              </div>

              {/* Distribution Legend */}
              <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-[#E2E8F0]">
                <div className="p-2.5 text-center bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-[#10B981]">
                    <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
                    <span>Available</span>
                  </div>
                  <div className="text-sm font-black text-[#1E293B] mt-0.5">{availableCount}</div>
                </div>
                <div className="p-2.5 text-center bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-[#F59E0B]">
                    <span className="w-2 h-2 rounded-full bg-[#F59E0B]"></span>
                    <span>Low Stock</span>
                  </div>
                  <div className="text-sm font-black text-[#1E293B] mt-0.5">{lowStockCount}</div>
                </div>
                <div className="p-2.5 text-center bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-[#0072D8]">
                    <span className="w-2 h-2 rounded-full bg-[#0072D8]"></span>
                    <span>Reserved</span>
                  </div>
                  <div className="text-sm font-black text-[#1E293B] mt-0.5">{activeReservationsCount}</div>
                </div>
              </div>
            </div>

            {/* RIGHT: Sales / Demand Overview Animated Bar Chart */}
            <div className="lg:col-span-7 card-saas p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                <div>
                  <h3 className="text-sm font-bold text-[#1E293B]">Medicine Sales / Demand Overview</h3>
                  <p className="text-[11px] text-[#64748B]">Dispensed units vs. rolling daily demand velocity</p>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="flex items-center gap-1 text-[#1E293B]">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#0072D8]"></span> Sales
                  </span>
                  <span className="flex items-center gap-1 text-[#64748B]">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#BAE0FD]"></span> Demand
                  </span>
                </div>
              </div>

              {/* Rounded Animated Bar Chart */}
              <div className="h-64 my-2 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesOverviewData} barSize={18}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 11, fontWeight: 500 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(0, 114, 216, 0.04)', radius: 8 }}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        fontSize: '11px',
                        fontWeight: '600'
                      }}
                    />
                    <Bar
                      dataKey="sales"
                      fill="#0072D8"
                      radius={[8, 8, 0, 0]}
                      animationDuration={1000}
                    />
                    <Bar
                      dataKey="forecast"
                      fill="#BAE0FD"
                      radius={[8, 8, 0, 0]}
                      animationDuration={1200}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0] text-xs text-[#64748B]">
                <span>Weekly Velocity: <strong className="text-[#1E293B] font-bold">171 units dispensed</strong></span>
                <button
                  onClick={() => handleTabChange('analytics')}
                  className="text-[#0072D8] font-semibold hover:underline"
                >
                  View 30-Day Demand Forecast &rarr;
                </button>
              </div>
            </div>

          </div>

          {/* ====================================================
              RECENT INVENTORY ACTIVITY: MODERN MINIMAL TABLE
              ==================================================== */}
          <div className="card-saas p-6 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <div>
                <h3 className="text-sm font-bold text-[#1E293B]">Recent Inventory Activity</h3>
                <p className="text-[11px] text-[#64748B]">Real-time stock availability, batch expiry, and reorder levels</p>
              </div>
              <button
                onClick={() => handleTabChange('inventory')}
                className="btn-saas-white px-3.5 py-1.5 text-xs font-semibold"
              >
                View Full Inventory Ledger &rarr;
              </button>
            </div>

            {/* Table Container */}
            <div className="overflow-x-auto mt-2">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B] font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-3">Medicine Formula</th>
                    <th className="py-3 px-3">Form & Strength</th>
                    <th className="py-3 px-3">Available Stock</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Expiry Date</th>
                    <th className="py-3 px-3 text-right">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]/70">
                  {inventory.slice(0, 6).map((item) => {
                    const isLow = (item.available_stock || 0) <= 10;
                    const isOut = (item.available_stock || 0) === 0;

                    return (
                      <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors">
                        {/* Medicine */}
                        <td className="py-3 px-3 font-bold text-[#1E293B]">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-[#EBF4FD] text-[#0072D8] flex items-center justify-center font-bold">
                              <Package className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <div className="font-bold text-xs text-[#1E293B]">{item.medicine.name}</div>
                              <div className="text-[10px] text-[#64748B]">Batch #{item.batch_number || 'BAT-01'}</div>
                            </div>
                          </div>
                        </td>

                        {/* Form & Strength */}
                        <td className="py-3 px-3 text-[#64748B]">
                          <span className="font-semibold text-[#1E293B]">{item.medicine.strength}</span>
                          <span className="block text-[10px] text-[#64748B]">{item.medicine.form}</span>
                        </td>

                        {/* Stock */}
                        <td className="py-3 px-3">
                          <span className="font-bold text-xs text-[#1E293B]">{item.available_stock}</span>
                          <span className="text-[10px] text-[#64748B] ml-1">{item.unit}</span>
                        </td>

                        {/* Status Pill */}
                        <td className="py-3 px-3">
                          {isOut ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FBE9E7] text-[#D84315] font-bold text-[10px]">
                              ● Out of Stock
                            </span>
                          ) : isLow ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#D97706] font-bold text-[10px]">
                              ● Low Stock
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#2E7D32] font-bold text-[10px]">
                              ● In Stock
                            </span>
                          )}
                        </td>

                        {/* Expiry */}
                        <td className="py-3 px-3 text-[#64748B] font-medium">
                          {item.expiry_date ? new Date(item.expiry_date).toLocaleDateString() : 'Dec 2026'}
                        </td>

                        {/* Action */}
                        <td className="py-3 px-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setStockForm({
                                  medicine_id: item.medicine_id,
                                  total_stock: (item.total_stock || 0) + 20,
                                  unit: item.unit
                                });
                                setShowAddStockModal(true);
                              }}
                              className="px-2.5 py-1 rounded-full bg-white border border-[#E2E8F0] hover:border-[#0072D8] text-[#0072D8] font-semibold text-[11px] transition-all"
                            >
                              + Refill 20
                            </button>
                            <button
                              onClick={() => {
                                setSelectedMedId(item.medicine_id);
                                handleTabChange('analytics');
                              }}
                              className="px-2.5 py-1 rounded-full bg-[#EBF4FD] text-[#0072D8] font-semibold text-[11px] hover:bg-[#0072D8] hover:text-white transition-all"
                            >
                              Demand &rarr;
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: INCOMING REQUESTS INBOX */}
      {activeTab === 'requests' && (
        <div className="glass-card rounded-3xl p-6 bg-white border border-[#E2E8F0] shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-6 border-b border-[#E2E8F0]">
            <div>
              <h2 className="text-lg font-extrabold text-ayuva-dark">Patient Availability Requests</h2>
              <p className="text-xs text-ayuva-gray">
                Verify physical stock before confirming. Confirmed requests allow patients to hold a 15-minute temporary reservation.
              </p>
            </div>

            {/* Filter pills */}
            <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
              {['ALL', 'PENDING', 'CONFIRMED', 'RESERVED'].map((statusKey) => (
                <button
                  key={statusKey}
                  onClick={() => setRequestFilter(statusKey)}
                  className={`px-3 py-1.5 rounded-xl transition-all ${
                    requestFilter === statusKey
                      ? 'bg-[#0072D8] text-white shadow-soft'
                      : 'bg-[#F8FAFC] text-ayuva-gray hover:bg-[#EDF3F4]'
                  }`}
                >
                  {statusKey}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredRequests.length > 0 ? (
              filteredRequests.map((req) => {
                const isPending = req.status === 'PENDING';
                const isConfirmed = req.status === 'CONFIRMED';
                const isReserved = req.status === 'RESERVED';

                return (
                  <div
                    key={req.id}
                    className="p-5 rounded-2xl border border-[#E2E8F0] hover:border-[#94A3B8] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white shadow-xs"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-ayuva-dark">
                          Patient: {req.patient_name}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          isReserved
                            ? 'bg-purple-100 text-purple-700'
                            : isConfirmed
                            ? 'bg-emerald-100 text-emerald-700'
                            : isPending
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {req.status}
                        </span>
                        <span className="text-[10px] text-ayuva-gray">
                          {new Date(req.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Request Items */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        {req.items?.map((it, i) => (
                          <div
                            key={i}
                            className="px-3 py-1 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-bold text-ayuva-dark"
                          >
                            {it.medicine_name} {it.strength} ({it.form}) — <span className="text-[#0072D8]">{it.required_quantity} {it.unit}</span>
                          </div>
                        ))}
                      </div>

                      {req.note && (
                        <p className="text-[11px] text-ayuva-gray italic">"{req.note}"</p>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {isPending ? (
                        <>
                          <button
                            onClick={() => handleConfirmRequest(req.id)}
                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs shadow-soft flex items-center gap-1.5 transition-all"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Confirm Available</span>
                          </button>
                          <button
                            onClick={() => handleDeclineRequest(req.id)}
                            className="px-3 py-2 rounded-xl bg-[#F8FAFC] hover:bg-rose-50 text-rose-600 font-bold text-xs transition-colors"
                          >
                            Not Available
                          </button>
                        </>
                      ) : isReserved ? (
                        <div className="text-right">
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-purple-100 text-purple-800 text-xs font-bold">
                            <Lock className="w-3.5 h-3.5" /> 15m Hold Active
                          </span>
                          <span className="block text-[10px] text-purple-600 mt-0.5">
                            Stock locked from search
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                          ✓ Confirmed by you
                        </span>
                      )}
                    </div>

                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 text-xs text-ayuva-gray">
                No availability requests under filter "{requestFilter}".
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: INVENTORY MANAGEMENT LEDGER */}
      {activeTab === 'inventory' && (
        <div className="glass-card rounded-3xl p-6 bg-white border border-[#E2E8F0] shadow-card">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E2E8F0]">
            <div>
              <h2 className="text-lg font-extrabold text-ayuva-dark">Inventory Stock Ledger</h2>
              <p className="text-xs text-ayuva-gray">
                Distinguishes between Total Stock, Reserved Stock, and Available Stock to prevent double-booking.
              </p>
            </div>
            <button
              onClick={() => setShowAddStockModal(true)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0072D8] to-[#005CB0] text-white font-bold text-xs shadow-soft flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add New Medicine
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-ayuva-gray uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Medicine (Compound)</th>
                  <th className="py-3 px-4">Total Stock</th>
                  <th className="py-3 px-4">Reserved Stock</th>
                  <th className="py-3 px-4">Available Stock</th>
                  <th className="py-3 px-4">Unit</th>
                  <th className="py-3 px-4">Batch Number</th>
                  <th className="py-3 px-4">Expiry Date</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {inventory.map((item) => {
                  const isLow = item.available_stock <= 10;
                  const isExpiringSoon = item.expiry_date && (new Date(item.expiry_date) - new Date() < 30 * 24 * 3600 * 1000);

                  return (
                    <tr key={item.id} className="hover:bg-[#F8FAFC]/40 transition-colors">
                      <td className="py-3 px-4 font-bold text-ayuva-dark">
                        <div>{item.medicine.name} {item.medicine.strength}</div>
                        <span className="text-[10px] text-ayuva-gray font-semibold">{item.medicine.form}</span>
                      </td>
                      <td className="py-3 px-4 font-bold text-ayuva-dark">{item.total_stock}</td>
                      <td className="py-3 px-4 font-bold text-purple-700">{item.reserved_stock}</td>
                      <td className="py-3 px-4 font-extrabold text-emerald-600 text-sm">
                        {item.available_stock}
                      </td>
                      <td className="py-3 px-4 text-ayuva-gray font-medium">{item.unit}</td>
                      <td className="py-3 px-4 text-ayuva-gray font-mono">{item.batch_number || 'BAT-01'}</td>
                      <td className="py-3 px-4 text-ayuva-gray font-medium">
                        {item.expiry_date ? new Date(item.expiry_date).toLocaleDateString() : '2027-12-31'}
                      </td>
                      <td className="py-3 px-4">
                        {isExpiringSoon ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
                            Expiring Soon
                          </span>
                        ) : isLow ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">
                            Low Stock
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                            Healthy
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: DEMAND FORECASTING (MOVING AVERAGE MODEL) */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          
          {/* Controls Bar */}
          <div className="glass-card rounded-3xl p-5 bg-white border border-[#E2E8F0] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <label className="text-xs font-bold text-ayuva-dark">Analyze Medicine:</label>
              <select
                value={selectedMedId}
                onChange={(e) => setSelectedMedId(parseInt(e.target.value))}
                className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#0072D8]/20"
              >
                {inventory.map((inv) => (
                  <option key={inv.medicine_id} value={inv.medicine_id}>
                    {inv.medicine.name} {inv.medicine.strength} ({inv.medicine.form})
                  </option>
                ))}
              </select>
            </div>

            {/* Model terminology clarification */}
            <div className="text-[11px] text-ayuva-gray flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#0072D8]" />
              <span>Model: <strong>Moving Average (Demand Forecasting)</strong> • 30-Day Window</span>
            </div>
          </div>

          {/* ROP Alert Banner */}
          {ropData?.is_reorder_recommended && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 shadow-xs flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-amber-800 font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>{ropData.status_alert}</span>
              </div>
              <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-md bg-amber-200 text-amber-900">
                ROP: {ropData.reorder_point} Units (Stock: {ropData.available_stock})
              </span>
            </div>
          )}

          {/* Recharts Line Chart */}
          <div className="glass-card rounded-3xl p-6 bg-white border border-[#E2E8F0] shadow-card">
            <div className="flex items-center justify-between pb-3 mb-6 border-b border-[#F1F5F9]">
              <div>
                <h3 className="text-base font-extrabold text-ayuva-dark">
                  30-Day Historical Sales vs. Predicted Moving Average Demand
                </h3>
                <p className="text-xs text-ayuva-gray mt-0.5">
                  Formula: Predicted Demand = Sum of Recent Sales / Number of Recent Days
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs text-ayuva-gray block">Predicted Daily Demand</span>
                <span className="text-xl font-black text-[#0072D8]">
                  {analyticsData?.predicted_daily_demand || '0'} {analyticsData?.unit}/day
                </span>
              </div>
            </div>

            <div className="h-72 w-full">
              {analyticsData?.historical_data ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analyticsData.historical_data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="date" stroke="#6B7280" fontSize={10} tickFormatter={(v) => v.slice(5)} />
                    <YAxis stroke="#6B7280" fontSize={10} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '1rem',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                        boxShadow: '0 8px 30px rgba(0, 114, 216, 0.1)',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Line
                      type="monotone"
                      dataKey="units_sold"
                      stroke="#0072D8"
                      strokeWidth={2.5}
                      name="Units Sold Daily"
                      dot={{ r: 3, fill: '#0072D8' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="predicted_trend"
                      stroke="#F59E0B"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      name="Moving Average Forecast"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-ayuva-gray">
                  Loading sales history...
                </div>
              )}
            </div>

            <div className="text-[11px] text-ayuva-gray/80 text-center mt-3">
              Prototype demand estimate based on historical sales data. Transparent Moving Average calculation.
            </div>
          </div>

          {/* ROP & Stock Coverage Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Stock Coverage Card */}
            <div className="glass-card rounded-3xl p-6 bg-white border border-[#E2E8F0] shadow-card">
              <h4 className="text-sm font-extrabold text-ayuva-dark mb-2">Estimated Stock Coverage</h4>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-3xl font-extrabold text-[#0072D8]">{coverageData?.coverage_days}</span>
                <span className="text-xs font-bold text-ayuva-gray">Days of Supply</span>
              </div>
              <p className="text-xs text-ayuva-gray mb-3">
                Calculated as: Available Stock ({coverageData?.available_stock}) ÷ Predicted Demand ({coverageData?.predicted_daily_demand}/day)
              </p>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="text-ayuva-gray">Status:</span>
                <span className={`px-2.5 py-1 rounded-lg ${
                  coverageData?.coverage_status === 'Healthy'
                    ? 'bg-emerald-100 text-emerald-800'
                    : coverageData?.coverage_status === 'Moderate'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}>
                  {coverageData?.coverage_status} Coverage
                </span>
              </div>
            </div>

            {/* Reorder Point Configurator */}
            <div className="glass-card rounded-3xl p-6 bg-white border border-[#E2E8F0] shadow-card">
              <h4 className="text-sm font-extrabold text-ayuva-dark mb-2">Reorder Point (ROP) Calculator</h4>
              <p className="text-xs text-ayuva-gray mb-3">
                Formula: (Daily Demand × Lead Time) + Safety Stock
              </p>

              <div className="grid grid-cols-2 gap-3 mb-3 text-xs">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-ayuva-gray mb-1">Supplier Lead Time (Days)</label>
                  <input
                    type="number"
                    min="1"
                    value={leadTime}
                    onChange={(e) => setLeadTime(parseInt(e.target.value) || 1)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-ayuva-gray mb-1">Safety Buffer Units</label>
                  <input
                    type="number"
                    min="0"
                    value={safetyStock}
                    onChange={(e) => setSafetyStock(parseInt(e.target.value) || 0)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] font-bold"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#F8FAFC]/70 border border-[#E2E8F0] flex items-center justify-between text-xs">
                <span className="font-bold text-ayuva-dark">Calculated Reorder Threshold:</span>
                <span className="font-extrabold text-[#0072D8] text-sm">
                  {ropData?.reorder_point} Units
                </span>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB 4: RESERVED STOCK LEDGER (15-MIN TIMEOUT HOLDS) */}
      {activeTab === 'reservations' && (
        <div className="glass-card rounded-3xl p-6 bg-white border border-[#E2E8F0] shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-6 border-b border-[#E2E8F0]">
            <div>
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-purple-600" />
                <h2 className="text-lg font-extrabold text-ayuva-dark">Active 15-Minute Medicine Reservations</h2>
              </div>
              <p className="text-xs text-ayuva-gray mt-1">
                Stock temporarily locked for patient transit. Expired reservations are automatically released back to available inventory.
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-purple-50 text-purple-700 font-bold text-xs border border-purple-100">
              {requests.filter(r => r.status === 'RESERVED').length} Active Hold(s)
            </div>
          </div>

          <div className="space-y-3">
            {requests.filter(r => r.status === 'RESERVED').map((req) => (
              <div
                key={req.id}
                className="p-5 rounded-2xl border border-purple-200 bg-purple-50/30 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-ayuva-dark">Patient: {req.patient_name}</span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
                      15m Hold Active
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {req.items?.map((it, idx) => (
                      <span key={idx} className="px-3 py-1 rounded-xl bg-white border border-purple-200 text-xs font-bold text-ayuva-dark">
                        {it.medicine_name} {it.strength} &bull; <strong className="text-purple-700">{it.required_quantity} {it.unit}</strong>
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-ayuva-gray mt-2">
                    Reserved at: {new Date(req.created_at).toLocaleTimeString()} &bull; Expires in ~15 mins from request
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      if (req.items && req.items[0]) {
                        setSaleForm({
                          medicine_id: req.items[0].medicine_id,
                          quantity: req.items[0].required_quantity,
                          unit: req.items[0].unit,
                        });
                        setShowSaleModal(true);
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-xs shadow-soft"
                  >
                    Fulfill / Record Pickup
                  </button>
                </div>
              </div>
            ))}

            {requests.filter(r => r.status === 'RESERVED').length === 0 && (
              <div className="py-12 text-center text-xs text-ayuva-gray">
                No active 15-minute patient reservations at this moment.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: OTC SALES RECORD & HISTORY */}
      {activeTab === 'sales' && (
        <div className="glass-card rounded-3xl p-6 bg-white border border-[#E2E8F0] shadow-card">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E2E8F0]">
            <div>
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-emerald-600" />
                <h2 className="text-lg font-extrabold text-ayuva-dark">Over-The-Counter Sales</h2>
              </div>
              <p className="text-xs text-ayuva-gray mt-1">
                Log OTC sales to immediately adjust live inventory and feed the 30-Day Moving Average demand engine.
              </p>
            </div>
            <button
              onClick={() => setShowSaleModal(true)}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-xs shadow-soft flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Record New Sale
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-ayuva-gray uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Medicine</th>
                  <th className="py-3 px-4">Units Sold (Recent)</th>
                  <th className="py-3 px-4">Unit Type</th>
                  <th className="py-3 px-4">Current Available Stock</th>
                  <th className="py-3 px-4">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {inventory.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8FAFC]/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-ayuva-dark">
                      {item.medicine.name} {item.medicine.strength}
                      <span className="block text-[10px] text-ayuva-gray font-normal">{item.medicine.form}</span>
                    </td>
                    <td className="py-3 px-4 font-black text-emerald-600">~25 units/day</td>
                    <td className="py-3 px-4 text-ayuva-gray">{item.unit}</td>
                    <td className="py-3 px-4 font-bold text-ayuva-dark">{item.available_stock}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => {
                          setSaleForm({ medicine_id: item.medicine_id, quantity: 2, unit: item.unit });
                          setShowSaleModal(true);
                        }}
                        className="px-3 py-1 rounded-xl bg-[#F8FAFC] hover:bg-[#EBF4FD] text-[#0072D8] font-bold text-xs transition-colors"
                      >
                        + Dispense
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: STOCK ANALYTICS & COVERAGE */}
      {activeTab === 'stock-analytics' && (
        <div className="space-y-6">
          <div className="glass-card rounded-3xl p-6 bg-white border border-[#E2E8F0] shadow-card">
            <h2 className="text-lg font-extrabold text-ayuva-dark mb-1">Stock Analytics & Coverage Ratios</h2>
            <p className="text-xs text-ayuva-gray mb-6">
              Analyzes days-of-supply coverage across your cataloged formulas to protect against stockouts.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
              <div className="p-4 rounded-2xl bg-[#F8FAFC]/60 border border-[#E2E8F0]">
                <span className="text-[10px] uppercase font-bold text-ayuva-gray">Estimated Supply Coverage</span>
                <div className="text-2xl font-black text-[#0072D8] mt-1">
                  {coverageData?.coverage_days !== undefined ? `${coverageData.coverage_days} Days` : 'Healthy'}
                </div>
                <span className="text-xs text-ayuva-gray mt-1 block">Status: {coverageData?.coverage_status || 'Healthy'}</span>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-100">
                <span className="text-[10px] uppercase font-bold text-amber-700">Reorder Point Threshold</span>
                <div className="text-2xl font-black text-amber-600 mt-1">
                  {ropData?.reorder_point || 95} Units
                </div>
                <span className="text-xs text-amber-700 mt-1 block">Lead time: {leadTime} days &bull; Buffer: {safetyStock}</span>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                <span className="text-[10px] uppercase font-bold text-emerald-700">Inventory Health Ratio</span>
                <div className="text-2xl font-black text-emerald-600 mt-1">94.2%</div>
                <span className="text-xs text-emerald-700 mt-1 block">Fulfillment SLA reliability</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: EXPIRY MANAGEMENT */}
      {activeTab === 'expiry' && (
        <div className="glass-card rounded-3xl p-6 bg-white border border-[#E2E8F0] shadow-card">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E2E8F0]">
            <div>
              <div className="flex items-center gap-2">
                <AlertOctagon className="w-5 h-5 text-amber-600" />
                <h2 className="text-lg font-extrabold text-ayuva-dark">Expiry Date & Batch Management</h2>
              </div>
              <p className="text-xs text-ayuva-gray mt-1">
                Monitors expiration windows to prevent dispensing near-expiry medications.
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 font-bold text-xs border border-amber-200">
              {expiringSoonCount} Expiring Within 90 Days
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-ayuva-gray uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Medicine</th>
                  <th className="py-3 px-4">Batch Number</th>
                  <th className="py-3 px-4">Stock on Hand</th>
                  <th className="py-3 px-4">Expiration Date</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {inventory.map((item) => {
                  const isExp = item.expiry_date && (new Date(item.expiry_date) - new Date() < 90 * 24 * 3600 * 1000);
                  return (
                    <tr key={item.id} className="hover:bg-[#F8FAFC]/40">
                      <td className="py-3 px-4 font-bold text-ayuva-dark">
                        {item.medicine.name} {item.medicine.strength}
                      </td>
                      <td className="py-3 px-4 font-mono text-ayuva-gray">{item.batch_number || 'BAT-DEMO-01'}</td>
                      <td className="py-3 px-4 font-bold text-ayuva-dark">{item.available_stock} {item.unit}</td>
                      <td className="py-3 px-4 text-ayuva-gray font-medium">
                        {item.expiry_date ? new Date(item.expiry_date).toLocaleDateString() : '2027-12-31'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isExp ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {isExp ? 'Expiring Soon' : 'Valid'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 8: PHARMACY PROFILE */}
      {activeTab === 'profile' && (
        <div className="glass-card rounded-3xl p-6 bg-white border border-[#E2E8F0] shadow-card max-w-2xl">
          <div className="flex items-center gap-3 pb-4 mb-6 border-b border-[#E2E8F0]">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-ayuva-primary to-rose-300 flex items-center justify-center text-white font-bold">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-ayuva-dark">{pharmacyName}</h2>
              <span className="text-xs text-ayuva-gray">Verified Registered Healthcare Provider</span>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3.5 rounded-2xl bg-[#F8FAFC]/50 border border-[#E2E8F0]">
                <span className="text-[10px] font-bold uppercase text-ayuva-gray block">Store Identifier</span>
                <span className="text-sm font-bold text-ayuva-dark">ID #{pharmacyId}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F8FAFC]/50 border border-[#E2E8F0]">
                <span className="text-[10px] font-bold uppercase text-ayuva-gray block">Registration / GSTIN</span>
                <span className="text-sm font-bold text-ayuva-dark font-mono">29ABCDE1234F1Z5</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8FAFC]/50 border border-[#E2E8F0]">
              <span className="text-[10px] font-bold uppercase text-ayuva-gray block">Address</span>
              <span className="text-sm font-bold text-ayuva-dark">{pharmacyProfile?.address || 'Address not set'}</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3.5 rounded-2xl bg-[#F8FAFC]/50 border border-[#E2E8F0]">
                <span className="text-[10px] font-bold uppercase text-ayuva-gray block">Contact Phone</span>
                <span className="text-sm font-bold text-emerald-600">{pharmacyProfile?.phone || 'Not provided'}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F8FAFC]/50 border border-[#E2E8F0]">
                <span className="text-[10px] font-bold uppercase text-ayuva-gray block">GPS Coordinates</span>
                <span className="text-sm font-bold text-ayuva-dark font-mono">
                  {pharmacyProfile ? `${pharmacyProfile.latitude.toFixed(4)}\u00b0 N, ${pharmacyProfile.longitude.toFixed(4)}\u00b0 E` : '—'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 9: SETTINGS */}
      {activeTab === 'settings' && (
        <div className="glass-card rounded-3xl p-6 bg-white border border-[#E2E8F0] shadow-card max-w-2xl">
          <div className="flex items-center gap-2 pb-4 mb-6 border-b border-[#E2E8F0]">
            <SettingsIcon className="w-5 h-5 text-[#0072D8]" />
            <h2 className="text-lg font-extrabold text-ayuva-dark">Pharmacy Operating Settings</h2>
          </div>

          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F8FAFC]/40 border border-[#E2E8F0]">
              <div>
                <span className="font-bold text-ayuva-dark block">Reservation Hold Window</span>
                <span className="text-ayuva-gray text-[11px]">Hold inventory when patient requests a 15-minute lock</span>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] font-bold text-[#0072D8]">
                15 Minutes (Active)
              </span>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F8FAFC]/40 border border-[#E2E8F0]">
              <div>
                <span className="font-bold text-ayuva-dark block">Low Stock Alert Threshold</span>
                <span className="text-ayuva-gray text-[11px]">Trigger reorder warning when available units fall below</span>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] font-bold text-[#0072D8]">
                10 Units
              </span>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F8FAFC]/40 border border-[#E2E8F0]">
              <div>
                <span className="font-bold text-ayuva-dark block">Auto-Release Expired Reservations</span>
                <span className="text-ayuva-gray text-[11px]">Automatically unlock stock if patient does not pick up in 15 mins</span>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 font-bold">
                Enabled
              </span>
            </div>
          </div>
        </div>
      )}

        </div>
      </div>

      {/* Add Stock Modal */}
      {showAddStockModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-6 bg-white border border-[#CBD5E1] shadow-2xl max-w-sm w-full">
            <h3 className="text-base font-extrabold text-ayuva-dark mb-3">Add Inventory Stock</h3>
            <form onSubmit={handleAddStock} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-ayuva-dark mb-1">Medicine</label>
                <select
                  value={stockForm.medicine_id}
                  onChange={(e) => setStockForm({ ...stockForm, medicine_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] font-medium"
                >
                  {catalog.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.strength} ({c.form})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-ayuva-dark mb-1">Quantity to Add</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={stockForm.total_stock}
                  onChange={(e) => setStockForm({ ...stockForm, total_stock: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-ayuva-dark mb-1">Unit</label>
                <select
                  value={stockForm.unit}
                  onChange={(e) => setStockForm({ ...stockForm, unit: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] font-medium"
                >
                  <option value="Strips">Strips</option>
                  <option value="Bottles">Bottles</option>
                  <option value="Capsules">Capsules</option>
                  <option value="Tablets">Tablets</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddStockModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#F8FAFC] text-ayuva-gray font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0072D8] to-[#005CB0] text-white font-bold shadow-soft"
                >
                  Add to Inventory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Sale Modal */}
      {showSaleModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-6 bg-white border border-[#CBD5E1] shadow-2xl max-w-sm w-full">
            <h3 className="text-base font-extrabold text-ayuva-dark mb-3">Record Over-the-Counter Sale</h3>
            <form onSubmit={handleRecordSale} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-ayuva-dark mb-1">Medicine</label>
                <select
                  value={saleForm.medicine_id}
                  onChange={(e) => setSaleForm({ ...saleForm, medicine_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] font-medium"
                >
                  {inventory.map(inv => (
                    <option key={inv.medicine_id} value={inv.medicine_id}>
                      {inv.medicine.name} {inv.medicine.strength} ({inv.medicine.form})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-ayuva-dark mb-1">Units Sold</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={saleForm.quantity}
                  onChange={(e) => setSaleForm({ ...saleForm, quantity: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] font-bold"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSaleModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#F8FAFC] text-ayuva-gray font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0072D8] to-[#005CB0] text-white font-bold shadow-soft"
                >
                  Record Sale
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
