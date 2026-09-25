import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Pill, User, ChevronDown, LogOut, Search, Calendar, FileText, Store, Shield, Sparkles } from 'lucide-react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';

export const Navbar = () => {
  const { user, logout, switchDemoPersona } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [personaOpen, setPersonaOpen] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  const handlePersonaSwitch = async (key) => {
    setIsSwitching(true);
    setPersonaOpen(false);
    try {
      const u = await switchDemoPersona(key);
      if (u.role === 'patient') navigate('/patient/dashboard');
      else if (u.role === 'pharmacy') navigate('/pharmacy/dashboard');
      else if (u.role === 'admin') navigate('/admin/dashboard');
    } catch (e) {
      console.error(e);
    } finally {
      setIsSwitching(false);
    }
  };

  const isActive = (path) => location.pathname === path;

  const homePath = user?.role === 'pharmacy'
    ? '/pharmacy/dashboard'
    : user?.role === 'patient'
    ? '/patient/dashboard'
    : user?.role === 'admin'
    ? '/admin/dashboard'
    : '/';

  return (
    <header className="sticky top-0 z-40 bg-[#EEF2F3]/90 backdrop-blur-md border-b border-[#D5E0E4] shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <Link to={homePath} className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-[#0072D8] flex items-center justify-center text-white shadow-soft group-hover:scale-105 transition-transform">
              <Pill className="w-5 h-5 rotate-45" />
            </div>
            <div>
              <span className="text-2xl font-bold tracking-tight text-[#1E293B] flex items-center gap-1">
                Ayuva<span className="text-[#0072D8] text-3xl leading-none">.</span>
              </span>
              <span className="hidden sm:block text-[10px] tracking-wider uppercase font-semibold text-[#64748B] -mt-1">
                {user?.role === 'pharmacy' ? 'Pharmacy Portal' : 'Medicines Managed'}
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            {/* Show Find Medicine only to patients or non-pharmacy guests */}
            {user?.role !== 'pharmacy' && (
              <Link
                to="/find-medicines"
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  isActive('/find-medicines')
                    ? 'bg-[#0072D8] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0072D8] hover:bg-white/80'
                }`}
              >
                <Search className="w-4 h-4" />
                Find Medicine
              </Link>
            )}

            {user?.role === 'patient' && (
              <>
                <Link
                  to="/patient/dashboard"
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    isActive('/patient/dashboard')
                      ? 'bg-[#0072D8] text-white shadow-xs'
                      : 'text-[#475569] hover:text-[#0072D8] hover:bg-white/80'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  Dashboard
                </Link>
                <Link
                  to="/patient/medicines"
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    isActive('/patient/medicines')
                      ? 'bg-[#0072D8] text-white shadow-xs'
                      : 'text-[#475569] hover:text-[#0072D8] hover:bg-white/80'
                  }`}
                >
                  <Pill className="w-4 h-4" />
                  My Medicines
                </Link>
                <Link
                  to="/patient/prescriptions"
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    isActive('/patient/prescriptions')
                      ? 'bg-[#0072D8] text-white shadow-xs'
                      : 'text-[#475569] hover:text-[#0072D8] hover:bg-white/80'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  Prescriptions
                </Link>
              </>
            )}

            {user?.role === 'pharmacy' && (
              <div className="flex items-center space-x-1">
                <Link
                  to="/pharmacy/dashboard"
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    isActive('/pharmacy/dashboard')
                      ? 'bg-[#0072D8] text-white shadow-xs'
                      : 'text-[#475569] hover:text-[#0072D8] hover:bg-white/80'
                  }`}
                >
                  <Store className="w-4 h-4" />
                  Pharmacy Dashboard
                </Link>
                <Link
                  to="/pharmacy/dashboard?tab=inventory"
                  className="px-3 py-2 rounded-full text-xs font-semibold transition-colors text-[#475569] hover:text-[#0072D8] hover:bg-white/80"
                >
                  Inventory
                </Link>
                <Link
                  to="/pharmacy/dashboard?tab=requests"
                  className="px-3 py-2 rounded-full text-xs font-semibold transition-colors text-[#475569] hover:text-[#0072D8] hover:bg-white/80"
                >
                  Requests
                </Link>
                <Link
                  to="/pharmacy/dashboard?tab=analytics"
                  className="px-3 py-2 rounded-full text-xs font-semibold transition-colors text-[#475569] hover:text-[#0072D8] hover:bg-white/80"
                >
                  Demand Forecasting
                </Link>
              </div>
            )}

            {user?.role === 'admin' && (
              <Link
                to="/admin/dashboard"
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  isActive('/admin/dashboard')
                    ? 'bg-[#0072D8] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0072D8] hover:bg-white/80'
                }`}
              >
                <Shield className="w-4 h-4" />
                Admin Panel
              </Link>
            )}
          </nav>

          {/* Auth Links / User */}
          <div className="flex items-center gap-3">

            {user ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-bold text-[#1E293B] leading-tight">{user.name}</span>
                  <span className="text-[10px] text-[#64748B] capitalize font-medium">{user.role}</span>
                </div>
                <button
                  onClick={logout}
                  className="p-2 rounded-xl text-[#64748B] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/auth?tab=login"
                  className="px-4 py-2 text-xs font-bold text-[#0072D8] hover:text-[#005CB0] transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/auth?tab=register"
                  className="px-4 py-2 rounded-full text-xs font-bold text-white bg-[#0072D8] hover:bg-[#005CB0] shadow-xs transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
