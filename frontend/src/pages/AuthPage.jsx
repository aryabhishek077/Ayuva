import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Pill, User, Store, Lock, Mail, Phone, MapPin, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';

export const AuthPage = () => {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'register' ? 'register' : 'login';
  const [tab, setTab] = useState(initialTab);
  useEffect(() => {
    const t = searchParams.get('tab') === 'register' ? 'register' : 'login';
    setTab(t);
    setError('');
  }, [searchParams]);
  const [role, setRole] = useState('patient'); // patient, pharmacy
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pharmacyName, setPharmacyName] = useState('');

  const { login, register, switchDemoPersona } = useAuth();
  const navigate = useNavigate();

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (tab === 'login') {
        const u = await login(email, password);
        if (u.role === 'patient') navigate('/patient/dashboard');
        else if (u.role === 'pharmacy') navigate('/pharmacy/dashboard');
        else navigate('/admin/dashboard');
      } else {
        const payload = {
          name,
          email,
          password,
          role,
          phone,
          address,
          pharmacy_name: role === 'pharmacy' ? pharmacyName : undefined,
          pharmacy_address: role === 'pharmacy' ? address : undefined,
        };
        const u = await register(payload);
        if (u.role === 'patient') navigate('/patient/dashboard');
        else if (u.role === 'pharmacy') navigate('/pharmacy/dashboard');
        else navigate('/admin/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (key) => {
    const cred = DEMO_ACCOUNTS[key];
    if (cred) {
      setEmail(cred.email);
      setPassword(cred.password);
      setTab('login');
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center bg-[#EEF2F3]">
      <div className="max-w-md w-full">
        
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0072D8] text-white flex items-center justify-center shadow-soft">
              <Pill className="w-5 h-5 rotate-45" />
            </div>
            <span className="text-2xl font-black text-[#1E293B]">Ayuva</span>
          </Link>
          <h2 className="text-2xl font-extrabold text-[#1E293B]">
            {tab === 'login' ? 'Welcome Back' : 'Create an Account'}
          </h2>
          <p className="text-xs text-[#64748B] mt-1">
            {tab === 'login'
              ? 'Access your medicine schedule or pharmacy management portal'
              : 'Join Ayuva to track medicines or manage pharmacy inventory'}
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl p-6 sm:p-8 shadow-xl border border-[#CBD5E1] bg-white">
          
          {/* Tabs */}
          <div className="flex rounded-full bg-[#EBF4FD] p-1 mb-6 border border-[#CBD5E1]">
            <button
              onClick={() => { setTab('login'); setError(''); }}
              className={`flex-1 py-2 rounded-full text-xs font-bold transition-all ${
                tab === 'login'
                  ? 'bg-[#0072D8] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              Log In
            </button>
            <button
              onClick={() => { setTab('register'); setError(''); }}
              className={`flex-1 py-2 rounded-full text-xs font-bold transition-all ${
                tab === 'register'
                  ? 'bg-[#0072D8] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-600 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            
            {tab === 'register' && (
              <>
                {/* Role Switcher */}
                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1.5">Account Role</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('patient')}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                        role === 'patient'
                          ? 'border-[#0072D8] bg-[#EBF4FD] text-[#0072D8]'
                          : 'border-[#CBD5E1] bg-white text-[#64748B]'
                      }`}
                    >
                      <User className="w-4 h-4" /> Patient
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('pharmacy')}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                        role === 'pharmacy'
                          ? 'border-[#0072D8] bg-[#EBF4FD] text-[#0072D8]'
                          : 'border-[#CBD5E1] bg-white text-[#64748B]'
                      }`}
                    >
                      <Store className="w-4 h-4" /> Pharmacy
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    {role === 'patient' ? 'Full Name' : 'Manager / Pharmacist Name'}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#0072D8]/20 text-xs bg-[#F8FAFC]"
                  />
                </div>

                {role === 'pharmacy' && (
                  <div>
                    <label className="block text-xs font-bold text-[#1E293B] mb-1">Pharmacy Name</label>
                    <input
                      type="text"
                      required
                      value={pharmacyName}
                      onChange={(e) => setPharmacyName(e.target.value)}
                      placeholder="e.g. JAY BHAVANI CHEMIST"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#0072D8]/20 text-xs bg-[#F8FAFC]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98450 00000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#0072D8]/20 text-xs bg-[#F8FAFC]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1E293B] mb-1">
                    {role === 'patient' ? 'Home Location' : 'Store Address'}
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. 124 Commercial Street, Medical Market"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#0072D8]/20 text-xs bg-[#F8FAFC]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#0072D8]/20 text-xs bg-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E293B] mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#0072D8]/20 text-xs bg-[#F8FAFC]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-[#0072D8] hover:bg-[#005CB0] text-white font-bold text-xs shadow-md transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Please wait...' : (tab === 'login' ? 'Log In to Ayuva' : 'Create Account')}
            </button>

          </form>

          {/* 1-Click Fill Demo Credentials for Quick Testing */}
          <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-[#0072D8]" />
              <span>Fill Demo Credentials</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => fillDemo('patient')}
                className="p-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EBF4FD] text-[#1E293B] text-left transition-colors border border-[#CBD5E1]"
              >
                <div className="font-bold text-[11px] text-[#0072D8]">Demo Patient</div>
                <div className="text-[10px] text-[#64748B]">patient@ayuva.demo</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('pharmacy1')}
                className="p-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EBF4FD] text-[#1E293B] text-left transition-colors border border-[#CBD5E1]"
              >
                <div className="font-bold text-[11px] text-[#0072D8]">Demo Pharmacy</div>
                <div className="text-[10px] text-[#64748B]">pharmacy1@ayuva.demo</div>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
