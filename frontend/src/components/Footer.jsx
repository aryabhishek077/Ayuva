import React from 'react';
import { Pill, Heart, ShieldCheck, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="bg-[#EEF2F3] border-t border-[#D5E0E4] pt-12 pb-8 mt-20 text-[#1E293B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#0072D8] flex items-center justify-center text-white shadow-soft">
                <Pill className="w-4 h-4 rotate-45" />
              </div>
              <span className="text-xl font-bold text-[#1E293B]">Ayuva</span>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Your medicines. Managed. Found.
              From smart in-app dosage reminders to real nearby pharmacy availability and road routing.
            </p>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0072D8]">
              <MapPin className="w-3.5 h-3.5" />
              <span>Connected Pharmacy Network</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">For Patients</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/find-medicines" className="hover:text-[#0072D8] transition-colors">Find Medicine Nearby</Link></li>
              <li><Link to="/patient/dashboard" className="hover:text-[#0072D8] transition-colors">Daily Schedule & Logs</Link></li>
              <li><Link to="/patient/medicines" className="hover:text-[#0072D8] transition-colors">Refill Supply Alerts</Link></li>
              <li><Link to="/patient/prescriptions" className="hover:text-[#0072D8] transition-colors">Multi-Medicine Matching</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">For Pharmacies</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/pharmacy/dashboard" className="hover:text-[#0072D8] transition-colors">Live Patient Requests</Link></li>
              <li><Link to="/pharmacy/dashboard" className="hover:text-[#0072D8] transition-colors">Demand Forecasting (Moving Avg)</Link></li>
              <li><Link to="/pharmacy/dashboard" className="hover:text-[#0072D8] transition-colors">Stock Coverage & ROP</Link></li>
              <li><Link to="/pharmacy/dashboard" className="hover:text-[#0072D8] transition-colors">Reserved Stock Ledger</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">Prototype Notice</h4>
            <p className="text-xs text-[#64748B] leading-relaxed mb-3">
              This prototype utilizes real-world mapped locations with demonstration inventory layers. Availability requires pharmacy confirmation.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white text-[11px] font-semibold text-[#0072D8] border border-[#CBD5E1]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Verified Pharmacy Coordinates</span>
            </div>
          </div>

        </div>

        <div className="pt-6 border-t border-[#D5E0E4] flex flex-col sm:flex-row items-center justify-between text-xs text-[#64748B] gap-3">
          <p>© 2026 Ayuva Healthcare Platform. Built for Aayuv Hackathon.</p>
          <p className="flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-[#0072D8] fill-[#0072D8]" /> for Connected Healthcare
          </p>
        </div>
      </div>
    </footer>
  );
};
