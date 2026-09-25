import React, { useState, useEffect } from 'react';
import { Shield, Users, Store, CheckCircle, XCircle, BarChart, Database } from 'lucide-react';
import { adminAPI } from '../services/api';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    try {
      const [sRes, uRes, pRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getUsers(),
        adminAPI.getPharmacies(),
      ]);
      setStats(sRes.data);
      setUsers(uRes.data);
      setPharmacies(pRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleToggleVerify = async (id) => {
    try {
      await adminAPI.toggleVerify(id);
      await fetchAdminData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EBF4FD] text-[#0072D8]">
            Platform Administration
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ayuva-dark tracking-tight mt-1">
          Ayuva Network Overview
        </h1>
        <p className="text-xs sm:text-sm text-ayuva-gray">
          Monitor connected users, pharmacies, system requests, and temporary inventory reservations.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <div className="glass-card rounded-2xl p-4 bg-white border border-[#E2E8F0] shadow-card">
          <span className="text-[11px] font-bold text-ayuva-gray uppercase block mb-1">Users</span>
          <span className="text-2xl font-extrabold text-ayuva-dark">{stats?.total_users || 0}</span>
        </div>
        <div className="glass-card rounded-2xl p-4 bg-white border border-[#E2E8F0] shadow-card">
          <span className="text-[11px] font-bold text-ayuva-gray uppercase block mb-1">Pharmacies</span>
          <span className="text-2xl font-extrabold text-ayuva-dark">{stats?.total_pharmacies || 0}</span>
        </div>
        <div className="glass-card rounded-2xl p-4 bg-white border border-[#E2E8F0] shadow-card">
          <span className="text-[11px] font-bold text-ayuva-gray uppercase block mb-1">Medicines Catalog</span>
          <span className="text-2xl font-extrabold text-ayuva-dark">{stats?.total_medicines_cataloged || 0}</span>
        </div>
        <div className="glass-card rounded-2xl p-4 bg-white border border-[#E2E8F0] shadow-card">
          <span className="text-[11px] font-bold text-ayuva-gray uppercase block mb-1">Requests</span>
          <span className="text-2xl font-extrabold text-ayuva-dark">{stats?.total_requests_processed || 0}</span>
        </div>
        <div className="glass-card rounded-2xl p-4 bg-white border border-[#E2E8F0] shadow-card">
          <span className="text-[11px] font-bold text-ayuva-gray uppercase block mb-1">Active Holds</span>
          <span className="text-2xl font-extrabold text-purple-700">{stats?.active_temporary_reservations || 0}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Pharmacies List */}
        <div className="glass-card rounded-3xl p-6 bg-white border border-[#E2E8F0] shadow-card">
          <h2 className="text-base font-extrabold text-ayuva-dark mb-4">Pharmacies (Bengaluru Cluster)</h2>
          <div className="space-y-3">
            {pharmacies.map((p) => (
              <div key={p.id} className="p-3.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-bold text-ayuva-dark">{p.name}</h4>
                  <p className="text-[11px] text-ayuva-gray truncate max-w-[280px]">{p.address}</p>
                  <span className="text-[10px] text-[#0072D8] font-semibold">
                    {p.inventory_count} items stocked • ({p.latitude}, {p.longitude})
                  </span>
                </div>
                <button
                  onClick={() => handleToggleVerify(p.id)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-colors ${
                    p.verified
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {p.verified ? '✓ Verified' : 'Pending'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Registered Users */}
        <div className="glass-card rounded-3xl p-6 bg-white border border-[#E2E8F0] shadow-card">
          <h2 className="text-base font-extrabold text-ayuva-dark mb-4">Registered Accounts</h2>
          <div className="space-y-3">
            {users.map((u) => (
              <div key={u.id} className="p-3.5 rounded-2xl border border-[#E2E8F0] bg-white flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-bold text-ayuva-dark">{u.name}</h4>
                  <p className="text-[11px] text-ayuva-gray">{u.email}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#EBF4FD] text-[#0072D8] font-bold text-[10px] uppercase">
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
