import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Pill, Bell, FileText, MapPin, CheckCircle2, BarChart3,
  ArrowRight, ShieldCheck, Clock, Sparkles, Navigation, ChevronRight
} from 'lucide-react';
import { useAuth, DEMO_ACCOUNTS } from '../context/AuthContext';

export const LandingPage = () => {
  const { user, switchDemoPersona } = useAuth();
  const navigate = useNavigate();

  const handleQuickDemo = async (personaKey) => {
    try {
      const u = await switchDemoPersona(personaKey);
      if (u.role === 'patient') navigate('/patient/dashboard');
      else if (u.role === 'pharmacy') navigate('/pharmacy/dashboard');
      else if (u.role === 'admin') navigate('/admin/dashboard');
    } catch (e) {
      console.error(e);
    }
  };

  const featureCards = [
    {
      icon: Pill,
      title: "Medicine Tracking",
      desc: "Track your daily medicines, dosages, intake schedules, and inventory levels."
    },
    {
      icon: Bell,
      title: "Smart Reminders",
      desc: "In-app alert system ensures you take the right medicine at the exact scheduled time."
    },
    {
      icon: FileText,
      title: "Prescription Management",
      desc: "Store prescriptions digitally and calculate multi-medicine fulfillment."
    },
    {
      icon: MapPin,
      title: "Adjustable Radius Search",
      desc: "Find genuine nearby pharmacies based on your real GPS location with adjustable search radius (1-10 km)."
    },
    {
      icon: CheckCircle2,
      title: "Pharmacy Stock Reservation",
      desc: "Send medicine availability requests for guaranteed 15-minute temporary inventory reservation."
    },
    {
      icon: BarChart3,
      title: "Pharmacy Demand Forecast",
      desc: "7-day moving average demand forecasting, reorder point alerts, and stockout prevention."
    }
  ];

  return (
    <div className="min-h-screen bg-[#EEF2F3]">
      
      {/* Quick Launchpad Strip */}
      <div className="bg-white/80 backdrop-blur-md border-b border-[#D5E0E4] py-2.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 flex-wrap text-xs">
          <div className="flex items-center gap-2 text-[#1E293B] font-semibold">
            <Sparkles className="w-4 h-4 text-[#0072D8]" />
            <span>1-Click Evaluator Launchpad:</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => handleQuickDemo('patient')}
              className="px-3 py-1 rounded-full bg-[#EBF4FD] hover:bg-[#D0E2F9] text-[#0072D8] font-bold transition-all border border-[#CBD5E1]"
            >
              👤 Patient (Rahul)
            </button>
            <button
              onClick={() => handleQuickDemo('pharmacy1')}
              className="px-3 py-1 rounded-full bg-[#EBF4FD] hover:bg-[#D0E2F9] text-[#0072D8] font-bold transition-all border border-[#CBD5E1]"
            >
              🏥 Pharmacy 1
            </button>
            <button
              onClick={() => handleQuickDemo('pharmacy2')}
              className="px-3 py-1 rounded-full bg-[#EBF4FD] hover:bg-[#D0E2F9] text-[#0072D8] font-bold transition-all border border-[#CBD5E1]"
            >
              🏪 Pharmacy 2
            </button>
            <button
              onClick={() => handleQuickDemo('admin')}
              className="px-3 py-1 rounded-full bg-[#EBF4FD] hover:bg-[#D0E2F9] text-[#0072D8] font-bold transition-all border border-[#CBD5E1]"
            >
              🛡️ Admin
            </button>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 text-[#0072D8] text-xs font-bold tracking-wide uppercase border border-[#CBD5E1] shadow-xs">
                <ShieldCheck className="w-4 h-4 text-[#0072D8]" />
                <span>Connected Healthcare & Medicine Access</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1E293B] tracking-tight leading-[1.15]">
                Your Health, Connected to Your <span className="text-[#0072D8] underline decoration-[#0072D8]/30">Medicines.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#64748B] max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Track your medicines, manage prescriptions, receive in-app reminders, and find nearby pharmacies for verified stock and reservation.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-3 justify-center lg:justify-start pt-2">
                <Link
                  to="/auth?tab=register"
                  className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#0072D8] hover:bg-[#005CB0] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/find-medicines"
                  className="w-full sm:w-auto px-8 py-4 rounded-full bg-white hover:bg-[#F8FAFC] text-[#0072D8] font-bold text-sm border border-[#CBD5E1] shadow-xs flex items-center justify-center gap-2 transition-all"
                >
                  <MapPin className="w-4 h-4 text-[#0072D8]" />
                  <span>Find Medicine Nearby</span>
                </Link>
              </div>

              {/* Supporting tagline */}
              <div className="pt-4 flex items-center justify-center lg:justify-start gap-4 text-xs font-medium text-[#64748B]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#0072D8]"></span>
                  Your medicines. Managed. Found.
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Dynamic Radius Nearby Search
                </span>
              </div>
            </div>

            {/* Right Hero Visual: Connected Healthcare Pipeline Component */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md">
                
                <div className="rounded-3xl p-6 shadow-xl relative z-10 border border-[#D5E0E4] bg-white/90 backdrop-blur-sm">
                  <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E2E8F0]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-3 h-3 rounded-full bg-[#0072D8]"></div>
                      <div className="w-3 h-3 rounded-full bg-[#3B82F6]"></div>
                      <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                      <span className="text-xs font-bold text-[#1E293B] ml-2">Ayuva Connected Journey</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EBF4FD] text-[#0072D8]">
                      LIVE SYSTEM
                    </span>
                  </div>

                  {/* Visual Steps Pipeline */}
                  <div className="space-y-3 relative">
                    
                    {/* Step 1 */}
                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] shadow-xs">
                      <div className="w-8 h-8 rounded-xl bg-[#EBF4FD] text-[#0072D8] flex items-center justify-center font-bold text-xs flex-shrink-0">
                        1
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-bold text-[#1E293B]">Patient Medication Schedule</div>
                        <div className="text-[11px] text-[#64748B]">Paracetamol 500mg (2x daily)</div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E2E8F0] text-[#0072D8] font-semibold">
                        Scheduled
                      </span>
                    </div>

                    {/* Step 2 */}
                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] shadow-xs">
                      <div className="w-8 h-8 rounded-xl bg-[#EBF4FD] text-[#0072D8] flex items-center justify-center font-bold text-xs flex-shrink-0">
                        2
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-bold text-[#1E293B]">Smart In-App Reminder</div>
                        <div className="text-[11px] text-[#64748B]">Dose alert: 09:00 PM</div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-semibold flex items-center gap-1 border border-amber-200">
                        <Clock className="w-3 h-3" /> Due
                      </span>
                    </div>

                    {/* Step 3 */}
                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#FFF7ED] border border-[#FED7AA] shadow-xs">
                      <div className="w-8 h-8 rounded-xl bg-[#FFEDD5] text-[#C2410C] flex items-center justify-center font-bold text-xs flex-shrink-0">
                        3
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-bold text-[#9A3412]">Refill Alert Triggered</div>
                        <div className="text-[11px] text-[#C2410C]">3 days supply remaining</div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FFEDD5] text-[#9A3412] font-bold border border-[#FDBA74]">
                        ⚠ Refill Soon
                      </span>
                    </div>

                    {/* Step 4 */}
                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] shadow-xs">
                      <div className="w-8 h-8 rounded-xl bg-[#EBF4FD] text-[#0072D8] flex items-center justify-center font-bold text-xs flex-shrink-0">
                        4
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-bold text-[#1E293B]">Adjustable Radius Search</div>
                        <div className="text-[11px] text-[#64748B]">Verified nearby medical shop found</div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                        Matched
                      </span>
                    </div>

                    {/* Step 5 */}
                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] shadow-xs">
                      <div className="w-8 h-8 rounded-xl bg-[#DCFCE7] text-emerald-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
                        5
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-bold text-emerald-900">Confirmed & 15-Min Reservation</div>
                        <div className="text-[11px] text-emerald-700">Verified inventory locked</div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center gap-1 border border-emerald-300">
                        <CheckCircle2 className="w-3 h-3" /> Locked
                      </span>
                    </div>

                  </div>

                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="py-16 bg-white border-y border-[#D5E0E4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold tracking-wider uppercase text-[#0072D8]">Core Capabilities</span>
            <h2 className="text-3xl font-extrabold text-[#1E293B] mt-1">Built for Patient Access & Pharmacy Efficiency</h2>
            <p className="text-sm text-[#64748B] mt-2">
              Every feature works together to prevent medication gaps, ensure strict 2 km radius access, and prevent stockouts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featureCards.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="rounded-3xl p-6 bg-[#F8FAFC] border border-[#E2E8F0] shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-[#EBF4FD] text-[#0072D8] flex items-center justify-center mb-4 shadow-xs">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-[#1E293B] mb-2">{feat.title}</h3>
                    <p className="text-xs text-[#64748B] leading-relaxed">{feat.desc}</p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#E2E8F0] flex items-center text-xs font-semibold text-[#0072D8]">
                    <span>Learn more</span>
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-[#EEF2F3]">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <div className="bg-[#0072D8] rounded-3xl p-10 sm:p-14 text-white shadow-xl relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-60 h-60 rounded-full bg-white/10 blur-2xl"></div>
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">Never Run Out of Essential Medicines</h2>
            <p className="text-sm sm:text-base text-blue-100 max-w-xl mx-auto mb-8">
              Experience the seamless transition from low-stock reminders to finding real verified nearby pharmacies with active temporary reservation.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => handleQuickDemo('patient')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white text-[#0072D8] font-bold text-xs shadow-md hover:bg-gray-100 transition-all"
              >
                Launch Demo Patient Flow
              </button>
              <button
                onClick={() => handleQuickDemo('pharmacy1')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white/15 text-white border border-white/30 font-bold text-xs hover:bg-white/25 transition-all"
              >
                Launch Pharmacy Portal
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
