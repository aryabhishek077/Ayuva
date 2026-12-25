import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Pill, Plus, Trash2, Edit3, Clock, AlertTriangle,
  Calendar, CheckCircle2, Search, ArrowRight, X
} from 'lucide-react';
import { patientAPI } from '../services/api';

export const MyMedicinesPage = () => {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState('medicines'); // medicines, history

  // Add Medicine Form
  const [selectedMedId, setSelectedMedId] = useState('');
  const [dosage, setDosage] = useState('1 Tablet');
  const [dosageUnits, setDosageUnits] = useState(1.0);
  const [frequency, setFrequency] = useState(2);
  const [currentQuantity, setCurrentQuantity] = useState(30);
  const [unit, setUnit] = useState('Tablets');
  const [reminderTimes, setReminderTimes] = useState(['09:00 AM', '09:00 PM']);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      const [medsRes, catRes, logsRes] = await Promise.all([
        patientAPI.getMedicines(),
        patientAPI.getAllCatalogMedicines(),
        patientAPI.getLogs(),
      ]);
      setMedicines(medsRes.data);
      setCatalog(catRes.data);
      if (catRes.data.length > 0 && !selectedMedId) {
        setSelectedMedId(catRes.data[0].id);
      }
      setLogs(logsRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddMedicine = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await patientAPI.addMedicine({
        medicine_id: parseInt(selectedMedId),
        dosage,
        dosage_units: parseFloat(dosageUnits),
        frequency: parseInt(frequency),
        current_quantity: parseInt(currentQuantity),
        unit,
        reminder_times: reminderTimes,
        notes,
      });
      setShowAddModal(false);
      await fetchData();
    } catch (e) {
      console.error('Failed to add medicine:', e);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this medicine?')) return;
    try {
      await patientAPI.deleteMedicine(id);
      await fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 max-w-[1500px] mx-auto pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#263238] tracking-tight">My Medicines</h1>
          <p className="text-xs sm:text-sm text-[#7A7A7A] mt-1">
            Manage your prescriptions, dosage intervals, reminders, and track low-stock refills.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-1 rounded-full flex items-center text-xs font-semibold bg-white border border-[#E2E8F0] shadow-soft-sm">
            <button
              onClick={() => setActiveTab('medicines')}
              className={`px-3.5 py-1.5 rounded-full transition-all ${
                activeTab === 'medicines' ? 'bg-[#0072D8] text-white font-bold shadow-pill-teal' : 'text-[#64748B] hover:text-[#0072D8]'
              }`}
            >
              Active Medicines ({medicines.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-3.5 py-1.5 rounded-full transition-all ${
                activeTab === 'history' ? 'bg-[#0072D8] text-white font-bold shadow-pill-teal' : 'text-[#64748B] hover:text-[#0072D8]'
              }`}
            >
              Intake History ({logs.length})
            </button>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="btn-teal-primary px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Medicine</span>
          </button>
        </div>
      </div>

      {activeTab === 'medicines' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {medicines.map((m) => {
            const isLow = m.is_refill_low;
            return (
              <div
                key={m.id}
                className={`card-saas p-6 flex flex-col justify-between transition-all duration-300 ${
                  isLow ? 'border-amber-300 shadow-soft-hover' : 'card-saas-hover'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EBF4FD] text-[#0072D8] border border-[#D0E2F9]">
                        {m.medicine.form}
                      </span>
                      <h3 className="text-base font-bold text-[#1E293B] mt-1.5">
                        {m.medicine.name} {m.medicine.strength}
                      </h3>
                      <p className="text-xs text-[#64748B]">{m.medicine.generic_name || m.medicine.category}</p>
                    </div>

                    <button
                      onClick={() => handleDelete(m.id)}
                      className="text-[#64748B] hover:text-rose-500 p-1.5 rounded-xl hover:bg-rose-50 transition-colors"
                      title="Delete medicine"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Stock Level Progress */}
                  <div className="mt-4 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-[#64748B] font-semibold">Remaining Supply</span>
                      <span className={`font-bold ${isLow ? 'text-[#D84315]' : 'text-[#1E293B]'}`}>
                        {m.current_quantity} {m.unit} ({m.days_remaining} days left)
                      </span>
                    </div>
                    <div className="w-full bg-[#E2E8F0] h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${isLow ? 'bg-[#D84315]' : 'bg-[#10B981]'}`}
                        style={{ width: `${Math.min(100, Math.max(8, (m.days_remaining / 30) * 100))}%` }}
                      ></div>
                    </div>
                    {isLow && (
                      <div className="text-[10px] text-[#D84315] font-bold mt-1.5 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Refill alert: Less than 5 days supply</span>
                      </div>
                    )}
                  </div>

                  {/* Reminder times pills */}
                  <div className="mt-3.5">
                    <span className="text-[11px] text-[#64748B] font-semibold block mb-1.5">Scheduled Doses:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {m.schedules && m.schedules.length > 0 ? (
                        m.schedules.map((s, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F1F5F7] text-[#0072D8] text-[11px] font-bold border border-[#E2E8F0]"
                          >
                            <Clock className="w-3 h-3 text-[#0072D8]" />
                            {s.reminder_time}
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-[#64748B]">No set times</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Card Action */}
                <div className="mt-6 pt-4 border-t border-[#E2E8F0] flex items-center justify-between">
                  {isLow ? (
                    <button
                      onClick={() => navigate(`/find-medicines?query=${encodeURIComponent(m.medicine.name)}&strength=${encodeURIComponent(m.medicine.strength)}&form=${encodeURIComponent(m.medicine.form)}`)}
                      className="w-full btn-teal-primary py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>Find Refill Nearby (2 km)</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      onClick={() => navigate(`/find-medicines?query=${encodeURIComponent(m.medicine.name)}&strength=${encodeURIComponent(m.medicine.strength)}&form=${encodeURIComponent(m.medicine.form)}`)}
                      className="w-full btn-saas-white py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 text-[#0072D8]"
                    >
                      <Search className="w-3.5 h-3.5 text-[#0072D8]" />
                      <span>Search Availability</span>
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        /* History Tab */
        <div className="card-3d p-6 sm:p-7 overflow-hidden">
          <h3 className="text-base font-black text-[#263238] mb-4">Medication Intake History</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#F2E6EA] text-[#7A7A7A] uppercase text-[10px] tracking-wider font-extrabold">
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Medicine Schedule</th>
                  <th className="py-3 px-4">Scheduled For</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Confirmation Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2E6EA]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FFF5F7]/30 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-[#263238]">
                      {log.logged_at ? new Date(log.logged_at).toLocaleString() : '—'}
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-[#263238]">
                      {log.medicine_name
                        ? `${log.medicine_name}${log.strength ? ` ${log.strength}` : ''}${log.form ? ` (${log.form})` : ''}`
                        : `Medicine #${log.patient_medicine_id}`}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#7A7A7A]">
                      {log.scheduled_time || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                        log.status === 'TAKEN' ? 'bg-emerald-100 text-emerald-800' :
                        log.status === 'MISSED' ? 'bg-amber-100 text-amber-800' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#7A7A7A] font-medium">
                      Logged In-App
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Medicine Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="card-saas p-6 sm:p-7 bg-white border border-[#E2E8F0] shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-5">
              <div>
                <h3 className="text-lg font-extrabold text-[#1E293B]">Add to Routine</h3>
                <p className="text-xs text-[#64748B]">Select verified pharmacy medicine from catalog</p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-ayuva-gray hover:text-ayuva-dark"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMedicine} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-ayuva-dark mb-1">Select Medicine (Compound Form)</label>
                <select
                  value={selectedMedId}
                  onChange={(e) => setSelectedMedId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] focus:outline-none focus:ring-2 focus:ring-[#0072D8]/20 text-xs font-semibold"
                >
                  {catalog.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.strength} - {c.form} ({c.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-ayuva-dark mb-1">Dosage Description</label>
                  <input
                    type="text"
                    required
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    placeholder="e.g. 1 Tablet"
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-ayuva-dark mb-1">Frequency (times/day)</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    required
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-ayuva-dark mb-1">Current Supply Quantity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={currentQuantity}
                    onChange={(e) => setCurrentQuantity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-ayuva-dark mb-1">Quantity Unit</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                  >
                    <option value="Tablets">Tablets</option>
                    <option value="Capsules">Capsules</option>
                    <option value="Strips">Strips</option>
                    <option value="Bottles">Bottles</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-ayuva-dark mb-1">Reminder Times (In-App)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={reminderTimes.join(', ')}
                    onChange={(e) => setReminderTimes(e.target.value.split(',').map(s => s.trim()))}
                    placeholder="09:00 AM, 09:00 PM"
                    className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                  />
                </div>
                <span className="text-[10px] text-ayuva-gray mt-1 block">Comma-separated times (e.g. 09:00 AM, 09:00 PM)</span>
              </div>

              <div>
                <label className="block font-bold text-ayuva-dark mb-1">Doctor's Advice / Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Take with warm water after meals"
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#F8FAFC] text-ayuva-gray font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#0072D8] hover:bg-[#005CB0] text-white font-bold text-xs shadow-soft transition-all"
                >
                  {saving ? 'Saving...' : 'Save Medication'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
