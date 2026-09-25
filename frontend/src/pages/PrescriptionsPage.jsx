import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText, Plus, Search, CheckCircle2, AlertCircle,
  MapPin, Clock, ArrowRight, ShieldCheck, Pill, X
} from 'lucide-react';
import { prescriptionAPI, patientAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const PrescriptionsPage = () => {
  const { userLocation } = useAuth();
  const navigate = useNavigate();

  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catalog, setCatalog] = useState([]);

  // Multi-medicine match state
  const [activeMatchingRx, setActiveMatchingRx] = useState(null);
  const [matchResults, setMatchResults] = useState([]);
  const [matchingLoading, setMatchingLoading] = useState(false);

  // New Rx Modal
  const [showNewModal, setShowNewModal] = useState(false);
  const [rxTitle, setRxTitle] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [rxItems, setRxItems] = useState([
    { medicine_id: '', required_quantity: 1, unit: 'Strips' }
  ]);
  const [savingRx, setSavingRx] = useState(false);

  const fetchPrescriptions = async () => {
    try {
      const [res, catRes] = await Promise.all([
        prescriptionAPI.getPrescriptions(),
        patientAPI.getAllCatalogMedicines(),
      ]);
      setPrescriptions(res.data);
      setCatalog(catRes.data);
      if (catRes.data.length > 0 && rxItems[0].medicine_id === '') {
        setRxItems([{ medicine_id: catRes.data[0].id, required_quantity: 2, unit: 'Strips' }]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const handleFindAllMedicines = async (prescription) => {
    setActiveMatchingRx(prescription);
    setMatchingLoading(true);
    try {
      const res = await prescriptionAPI.getPharmacyMatches(
        prescription.id,
        userLocation?.lat || 18.9892,
        userLocation?.lon || 73.1275
      );
      setMatchResults(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setMatchingLoading(false);
    }
  };

  const handleCreatePrescription = async (e) => {
    e.preventDefault();
    setSavingRx(true);
    try {
      await prescriptionAPI.createPrescription({
        title: rxTitle,
        doctor_name: doctorName,
        file_url: '/demo-prescription-scan.pdf',
        items: rxItems.map(it => ({
          medicine_id: parseInt(it.medicine_id),
          required_quantity: parseInt(it.required_quantity),
          unit: it.unit
        }))
      });
      setShowNewModal(false);
      setRxTitle('');
      setDoctorName('');
      await fetchPrescriptions();
    } catch (e) {
      console.error('Failed to create prescription:', e);
    } finally {
      setSavingRx(false);
    }
  };

  const addItemRow = () => {
    if (catalog.length > 0) {
      setRxItems([...rxItems, { medicine_id: catalog[0].id, required_quantity: 1, unit: 'Strips' }]);
    }
  };

  const updateItemRow = (idx, field, val) => {
    const updated = [...rxItems];
    updated[idx][field] = val;
    setRxItems(updated);
  };

  const removeItemRow = (idx) => {
    if (rxItems.length > 1) {
      setRxItems(rxItems.filter((_, i) => i !== idx));
    }
  };

  return (
    <div className="space-y-8 max-w-[1500px] mx-auto pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#263238] tracking-tight">Prescriptions</h1>
          <p className="text-xs sm:text-sm text-[#7A7A7A] mt-1">
            Store digital prescriptions and calculate complete multi-medicine fulfilment across nearby pharmacies.
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="btn-3d-primary px-4 py-2.5 text-xs font-bold flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Upload / Add Prescription</span>
        </button>
      </div>

      {/* Prescriptions List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {prescriptions.map((rx) => (
          <div
            key={rx.id}
            className="card-saas p-6 sm:p-7 flex flex-col justify-between card-saas-hover"
          >
            <div>
              <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-[#E2E8F0]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#EBF4FD] border border-[#D0E2F9] text-[#0072D8] flex items-center justify-center shadow-soft-sm">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#1E293B]">{rx.title}</h3>
                    <p className="text-xs text-[#64748B]">
                      Doctor: <strong className="text-[#1E293B]">{rx.doctor_name || 'Dr. Specialist'}</strong> • {new Date(rx.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#F1F5F7] text-[#0072D8] border border-[#E2E8F0]">
                  {rx.items?.length || 0} Medicines
                </span>
              </div>

              {/* Items List */}
              <div className="space-y-2 mb-6">
                <span className="text-xs font-bold uppercase tracking-wider text-[#64748B] block">
                  Prescribed Medicines & Quantities:
                </span>
                {rx.items?.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <Pill className="w-4 h-4 text-[#0072D8]" />
                      <div>
                        <span className="font-bold text-[#1E293B]">
                          {item.medicine.name} {item.medicine.strength}
                        </span>
                        <span className="text-[#64748B] ml-1.5 font-medium">
                          ({item.medicine.form})
                        </span>
                      </div>
                    </div>
                    <div className="font-bold text-[#0072D8] bg-white px-2.5 py-1 rounded-lg border border-[#E2E8F0]">
                      {item.required_quantity} {item.unit}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Match Action */}
            <div className="pt-4 border-t border-[#E2E8F0]">
              <button
                onClick={() => handleFindAllMedicines(rx)}
                className="w-full btn-teal-primary py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4" />
                <span>Find All at Nearby Pharmacies</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Prescription Fulfilment Results Drawer/Section */}
      {activeMatchingRx && (
        <div className="card-saas p-6 sm:p-8 shadow-soft mb-12">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-6 border-b border-[#E2E8F0]">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EBF4FD] text-[#0072D8] border border-[#D0E2F9]">
                  Multi-Item Match Intelligence
                </span>
                <span className="text-xs font-semibold text-[#64748B]">
                  Rx: <strong className="text-[#1E293B]">{activeMatchingRx.title}</strong>
                </span>
              </div>
              <h2 className="text-lg font-bold text-[#1E293B] mt-1">
                Ranked Nearby Pharmacies by Prescription Fulfilment
              </h2>
            </div>

            <button
              onClick={() => setActiveMatchingRx(null)}
              className="btn-saas-white text-xs font-semibold px-3 py-1.5 self-start sm:self-auto"
            >
              Close Results
            </button>
          </div>

          {matchingLoading ? (
            <div className="py-12 text-center">
              <div className="w-8 h-8 border-3 border-[#0072D8] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <span className="text-xs text-[#64748B] font-semibold">Comparing stock across nearby pharmacies...</span>
            </div>
          ) : (
            <div className="space-y-3.5">
              {matchResults.map((match, idx) => {
                const isComplete = match.is_complete_match;
                return (
                  <div
                    key={idx}
                    className={`card-saas p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                      isComplete
                        ? 'border-emerald-300 bg-[#E8F5E9]/30'
                        : 'card-saas-hover'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-base font-bold text-[#1E293B]">
                          {match.pharmacy.name}
                        </span>
                        {isComplete && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]">
                            <CheckCircle2 className="w-3.5 h-3.5" /> 100% Full Fulfilment
                          </span>
                        )}
                        <span className="text-xs font-semibold text-[#0072D8] flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {match.road_distance_km} km road ({match.travel_time_mins} mins)
                        </span>
                      </div>

                      <p className="text-xs text-[#64748B]">{match.pharmacy.address}</p>

                      <div className="flex items-center gap-4 text-xs font-semibold pt-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[#64748B]">Medicine Fulfilment:</span>
                          <strong className={isComplete ? 'text-[#2E7D32]' : 'text-[#1E293B]'}>
                            {match.fulfilled_items} of {match.total_required_items} ({match.medicine_match_percentage}%)
                          </strong>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="text-[#64748B]">Quantity Fulfilment:</span>
                          <strong className="text-[#1E293B]">
                            {match.quantity_fulfilment_percentage}%
                          </strong>
                        </div>
                      </div>

                      {match.missing_medicines && match.missing_medicines.length > 0 && (
                        <div className="text-[11px] text-[#D84315] font-medium">
                          Missing in stock: {match.missing_medicines.join(', ')}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => navigate(`/find-medicines?pharmacy_id=${match.pharmacy.id}`)}
                        className="btn-teal-primary px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <span>View at Pharmacy</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* New Prescription Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="card-saas p-6 sm:p-7 bg-white border border-[#E2E8F0] shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-5">
              <div>
                <h3 className="text-lg font-extrabold text-[#1E293B]">Add New Prescription</h3>
                <p className="text-xs text-[#64748B]">Add required medicines and quantity units</p>
              </div>
              <button
                onClick={() => setShowNewModal(false)}
                className="p-1 rounded-lg text-[#64748B] hover:text-[#1E293B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePrescription} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#1E293B] mb-1">Prescription Title</label>
                <input
                  type="text"
                  required
                  value={rxTitle}
                  onChange={(e) => setRxTitle(e.target.value)}
                  placeholder="e.g. Monthly Pediatric Rx"
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs bg-[#F8FAFC]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#1E293B] mb-1">Doctor Name</label>
                <input
                  type="text"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  placeholder="e.g. Dr. Ramesh Patel, MBBS"
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs bg-[#F8FAFC]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="font-bold text-[#1E293B]">Prescription Medicines</label>
                  <button
                    type="button"
                    onClick={addItemRow}
                    className="text-[11px] font-bold text-[#0072D8] hover:underline"
                  >
                    + Add Item
                  </button>
                </div>

                <div className="space-y-3">
                  {rxItems.map((row, idx) => (
                    <div key={idx} className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                      <div>
                        <label className="block text-[10px] font-bold text-[#64748B] mb-1">Medicine Form</label>
                        <select
                          value={row.medicine_id}
                          onChange={(e) => updateItemRow(idx, 'medicine_id', e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-medium bg-white"
                        >
                          {catalog.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name} {c.strength} ({c.form})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-[#64748B] mb-1">Required Qty</label>
                          <input
                            type="number"
                            min="1"
                            value={row.required_quantity}
                            onChange={(e) => updateItemRow(idx, 'required_quantity', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] text-xs bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#64748B] mb-1">Unit</label>
                          <select
                            value={row.unit}
                            onChange={(e) => updateItemRow(idx, 'unit', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] text-xs bg-white"
                          >
                            <option value="Strips">Strips</option>
                            <option value="Bottles">Bottles</option>
                            <option value="Tablets">Tablets</option>
                            <option value="Capsules">Capsules</option>
                          </select>
                        </div>
                      </div>

                      {rxItems.length > 1 && (
                        <div className="text-right">
                          <button
                            type="button"
                            onClick={() => removeItemRow(idx)}
                            className="text-[10px] text-rose-500 font-bold hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#E2E8F0] text-[#64748B] font-bold text-xs hover:bg-[#CBD5E1]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingRx}
                  className="px-5 py-2 rounded-full bg-[#0072D8] hover:bg-[#005CB0] text-white font-bold text-xs shadow-xs"
                >
                  {savingRx ? 'Creating...' : 'Save Prescription'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
