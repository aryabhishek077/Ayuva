import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Pill, Clock, FileText, Search,
  Calendar, CheckCircle2, User, Settings, Package,
  ShoppingBag, TrendingUp, Boxes, AlertOctagon, Store,
  Bell, LogOut, Menu, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const DashboardLayout = ({ children, pageTitle, pageSubtitle }) => {
  const {
    user,
    logout,
    userLocation
  } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  const role = user?.role || 'patient';
  const queryParams = new URLSearchParams(location.search);
  const activeTabParam = queryParams.get('tab');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!globalSearch.trim()) return;
    if (role === 'patient') {
      navigate(`/find-medicines?query=${encodeURIComponent(globalSearch.trim())}`);
    } else {
      navigate(`/pharmacy/dashboard?tab=inventory&search=${encodeURIComponent(globalSearch.trim())}`);
    }
  };

  // MAIN MENU items for Patient
  const patientMainMenu = [
    { label: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard, exact: true },
    { label: 'My Medicines', path: '/patient/medicines', icon: Pill },
    { label: 'Reminders', path: '/patient/dashboard?tab=reminders', icon: Clock, tab: 'reminders' },
    { label: 'Prescriptions', path: '/patient/prescriptions', icon: FileText },
    { label: 'Find Medicine', path: '/find-medicines', icon: Search },
    { label: 'Requests', path: '/patient/dashboard?tab=requests', icon: Calendar, tab: 'requests' },
    { label: 'Reservations', path: '/patient/dashboard?tab=reservations', icon: CheckCircle2, tab: 'reservations' },
  ];

  // ACCOUNT items for Patient
  const patientAccountMenu = [
    { label: 'Profile', path: '/patient/dashboard?tab=profile', icon: User, tab: 'profile' },
    { label: 'Settings', path: '/patient/dashboard?tab=settings', icon: Settings, tab: 'settings' },
  ];

  // MAIN MENU items for Pharmacy Manager
  const pharmacyMainMenu = [
    { label: 'Dashboard', path: '/pharmacy/dashboard?tab=dashboard', icon: LayoutDashboard, tab: 'dashboard' },
    { label: 'Inventory', path: '/pharmacy/dashboard?tab=inventory', icon: Package, tab: 'inventory' },
    { label: 'Medicine Requests', path: '/pharmacy/dashboard?tab=requests', icon: FileText, tab: 'requests' },
    { label: 'Reservations', path: '/pharmacy/dashboard?tab=reservations', icon: CheckCircle2, tab: 'reservations' },
    { label: 'Sales', path: '/pharmacy/dashboard?tab=sales', icon: ShoppingBag, tab: 'sales' },
    { label: 'Demand Forecast', path: '/pharmacy/dashboard?tab=analytics', icon: TrendingUp, tab: 'analytics' },
    { label: 'Stock Analytics', path: '/pharmacy/dashboard?tab=stock-analytics', icon: Boxes, tab: 'stock-analytics' },
    { label: 'Expiry Management', path: '/pharmacy/dashboard?tab=expiry', icon: AlertOctagon, tab: 'expiry' },
  ];

  // ACCOUNT items for Pharmacy Manager
  const pharmacyAccountMenu = [
    { label: 'Pharmacy Profile', path: '/pharmacy/dashboard?tab=profile', icon: Store, tab: 'profile' },
    { label: 'Settings', path: '/pharmacy/dashboard?tab=settings', icon: Settings, tab: 'settings' },
  ];

  const mainMenu = role === 'pharmacy' ? pharmacyMainMenu : patientMainMenu;
  const accountMenu = role === 'pharmacy' ? pharmacyAccountMenu : patientAccountMenu;

  const isItemActive = (item) => {
    if (item.tab) {
      return location.pathname === item.path.split('?')[0] && activeTabParam === item.tab;
    }
    if (item.exact) {
      return location.pathname === item.path && !activeTabParam;
    }
    return location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
  };

  const userName = user?.name || (role === 'pharmacy' ? 'Jay Bhavani Chemist' : 'Rahul Sharma');
  const userGreeting = pageTitle || `Welcome back, ${userName.split(' ')[0]}!`;
  const userSubtext = pageSubtitle || (
    role === 'pharmacy'
      ? "Here's your pharmacy stock, demand intelligence, and patient reservation overview."
      : "Here's your health overview for today."
  );

  return (
    <div className="min-h-screen bg-[#EEF2F3] text-[#1E293B] flex flex-col antialiased">

      <div className="flex-1 flex max-w-[1680px] w-full mx-auto">

        {/* ====================================================
            SIDEBAR (Soft cool gray / pale blue-gray)
            ==================================================== */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#F1F5F7] border-r border-[#E2E8F0] flex flex-col transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
          }`}
        >
          {/* Logo Area */}
          <div className="p-6 pb-5 flex items-center justify-between">
            <Link
              to={role === 'pharmacy' ? '/pharmacy/dashboard' : '/patient/dashboard'}
              className="flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#0072D8] flex items-center justify-center text-white shadow-soft-sm group-hover:scale-105 transition-transform">
                <Pill className="w-5 h-5 rotate-45 stroke-[2.2]" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight text-[#0072D8] flex items-center">
                  AYUVA
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#64748B] block -mt-0.5">
                  {role === 'pharmacy' ? 'Pharmacy SaaS' : 'Healthcare SaaS'}
                </span>
              </div>
            </Link>

            {/* Mobile close */}
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 rounded-xl text-[#64748B] hover:bg-[#E2E8F0] hover:text-[#0072D8]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Groups */}
          <div className="flex-1 px-4 py-2 overflow-y-auto space-y-6">

            {/* GROUP 1: MAIN MENU */}
            <div>
              <div className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-widest text-[#64748B]/80">
                MAIN MENU
              </div>
              <nav className="space-y-1">
                {mainMenu.map((item, idx) => {
                  const active = isItemActive(item);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={idx}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-full text-xs font-semibold transition-all ${
                        active
                          ? 'sidebar-pill-active font-bold'
                          : 'sidebar-pill-inactive'
                      }`}
                    >
                      <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-white' : 'text-[#64748B]'}`} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* GROUP 2: ACCOUNT */}
            <div>
              <div className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-widest text-[#64748B]/80">
                ACCOUNT
              </div>
              <nav className="space-y-1">
                {accountMenu.map((item, idx) => {
                  const active = isItemActive(item);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={idx}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-full text-xs font-semibold transition-all ${
                        active
                          ? 'sidebar-pill-active font-bold'
                          : 'sidebar-pill-inactive'
                      }`}
                    >
                      <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-white' : 'text-[#64748B]'}`} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

          </div>

          {/* Sidebar Footer Account Badge */}
          <div className="p-4 border-t border-[#E2E8F0]">
            <div className="p-3 rounded-2xl bg-white border border-[#E2E8F0] shadow-soft-sm flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#0072D8] text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                {userName[0]?.toUpperCase() || 'A'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-[#1E293B] truncate">
                  {userName}
                </div>
                <div className="text-[10px] text-[#64748B] capitalize truncate">
                  {role === 'pharmacy' ? 'Pharmacy Manager' : 'Verified Patient'}
                </div>
              </div>
            </div>
          </div>

        </aside>

        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-xs lg:hidden"
          ></div>
        )}

        {/* ====================================================
            MAIN WORKSPACE
            ==================================================== */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

          {/* TOP HEADER */}
          <header className="sticky top-0 z-30 bg-[#EEF2F3]/90 backdrop-blur-md border-b border-[#E2E8F0] px-6 sm:px-8 py-3.5 flex items-center justify-between gap-4">

            {/* Left: Mobile hamburger & Search bar */}
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-white border border-[#E2E8F0] text-[#1E293B] hover:text-[#0072D8]"
              >
                <Menu className="w-4 h-4" />
              </button>

              {/* Rounded search bar with search icon */}
              <form onSubmit={handleSearchSubmit} className="relative w-full max-w-xs sm:max-w-sm">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Search"
                  className="w-full pl-9 pr-3 py-1.5 rounded-full border border-[#E2E8F0] bg-white text-xs text-[#1E293B] placeholder-[#94A3B8] focus:outline-none focus:border-[#0072D8] focus:ring-1 focus:ring-[#0072D8]/20 transition-all"
                />
              </form>
            </div>

            {/* Right: Location Mode, Notification, Persona, Profile */}
            <div className="flex items-center gap-2.5 flex-shrink-0">

              {/* Notification Icon */}
              <div className="relative">
                <button
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="w-9 h-9 rounded-full bg-white border border-[#E2E8F0] hover:border-[#0072D8] flex items-center justify-center text-[#64748B] hover:text-[#0072D8] transition-colors relative"
                >
                  <Bell className="w-4 h-4" />
                  <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-[#0072D8] rounded-full"></span>
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-[#E2E8F0] shadow-soft-hover p-3.5 z-50">
                    <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
                      <span className="text-xs font-bold text-[#1E293B]">Notifications</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EBF4FD] text-[#0072D8]">2 New</span>
                    </div>
                    <div className="py-2 space-y-2 text-xs">
                      <div className="p-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="font-bold text-[#1E293B]">Medicine Refill Notice</div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">Paracetamol 500mg supply is estimated at 3 days remaining.</div>
                      </div>
                      <div className="p-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="font-bold text-[#1E293B]">Pharmacy Network</div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">Verified pharmacies connected to the prescription network.</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Image, Name, Role */}
              <div className="flex items-center gap-2 pl-2 border-l border-[#E2E8F0]">
                <div className="w-8 h-8 rounded-full bg-[#0072D8] text-white flex items-center justify-center font-bold text-xs">
                  {userName[0]?.toUpperCase() || 'U'}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-bold text-[#1E293B] leading-none truncate max-w-[120px]">
                    {userName}
                  </div>
                  <div className="text-[10px] text-[#64748B] capitalize mt-0.5">
                    {role === 'pharmacy' ? 'Manager' : 'Patient'}
                  </div>
                </div>

                <button
                  onClick={logout}
                  title="Log out"
                  className="p-1.5 rounded-full text-[#64748B] hover:text-[#EF4444] hover:bg-white transition-colors ml-1"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

            </div>

          </header>

          {/* PAGE CONTENT CONTAINER */}
          <main className="flex-1 p-6 sm:p-8 overflow-y-auto">
            
            {/* Welcome Greeting Banner (Center / Left Below Header) */}
            <div className="mb-6">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B] tracking-tight">
                {userGreeting}
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                {userSubtext}
              </p>
            </div>

            {children}
          </main>

        </div>

      </div>

    </div>
  );
};

export default DashboardLayout;
