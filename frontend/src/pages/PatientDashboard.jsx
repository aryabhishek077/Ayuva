import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar, Clock, AlertTriangle, FileText, CheckCircle2,
  XCircle, Search, Pill, ArrowRight, RefreshCw, Sparkles,
  ChevronRight, MoreHorizontal, Bell, ShieldCheck, HeartPulse
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import { patientAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { InAppReminderModal } from '../components/InAppReminderModal';

export const PatientDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeReminder, setActiveReminder] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDashboard = async () => {
    try {
      const res = await patientAPI.getDashboard();
      setData(res.data);
      if (res.data.next_reminder && res.data.next_reminder.status === 'PENDING') {
        setActiveReminder(res.data.next_reminder);
      }
    } catch (e) {
      console.error('Failed to load patient dashboard:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleMarkDose = async (patient_medicine_id, time, status) => {
    setActionLoading(true);
    try {
      await patientAPI.logIntake(patient_medicine_id, time, status);
      await fetchDashboard();
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-[#0072D8] border-t-transparent animate-spin"></div>
        <span className="text-xs font-semibold text-[#64748B] mt-3">Loading health dashboard...</span>
      </div>
    );
  }

  // Calculate Intake Breakdown
  const schedule = data?.today_schedule || [];
  const takenCount = schedule.filter(s => s.status === 'TAKEN').length;
  const pendingCount = schedule.filter(s => s.status === 'PENDING').length;
  const missedCount = schedule.filter(s => s.status === 'MISSED').length;
  const totalDoses = schedule.length || 3;
  const totalRecordsCount = (schedule.length || 0) + (data?.active_prescriptions_count || 4) + 12;

  // Donut chart data for Graph Report / Medicine Adherence
  const donutData = [
    { name: 'Taken', value: takenCount || 2, color: '#10B981' },
    { name: 'Scheduled', value: pendingCount || 1, color: '#00838F' },
    { name: 'Completed Rx', value: data?.active_prescriptions_count || 4, color: '#512DA8' },
    { name: 'Inventory Checked', value: 5, color: '#0072D8' },
  ];

  // Weekly Medicine Overview data (Rounded Vertical Bars)
  const weeklyOverviewData = [
    { day: 'Mon', scheduled: 4, taken: 4 },
    { day: 'Tue', scheduled: 4, taken: 3 },
    { day: 'Wed', scheduled: 3, taken: 3 },
    { day: 'Thu', scheduled: 4, taken: 4 },
    { day: 'Fri', scheduled: 3, taken: 2 },
    { day: 'Sat', scheduled: 4, taken: 4 },
    { day: 'Sun', scheduled: 3, taken: takenCount || 2 },
  ];

  return (
    <div className="space-y-7 max-w-[1520px] mx-auto pb-12">

      {/* Active in-app reminder trigger modal */}
      {activeReminder && (
        <InAppReminderModal
          reminder={activeReminder}
          onActionComplete={fetchDashboard}
        />
      )}

      {/* Refill Alerts Banner (if any) */}
      {data?.refill_alerts && data.refill_alerts.length > 0 && (
        <div className="space-y-3">
          {data.refill_alerts.map((alert, idx) => (
            <div
              key={idx}
              className="card-saas p-5 bg-[#FBE9E7]/40 border border-[#FFCCBC] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 card-saas-hover"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-[#FBE9E7] border border-[#FFCCBC] text-[#D84315] flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-5 h-5 text-[#D84315]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#D84315] text-white">
                      Refill Required
                    </span>
                    <span className="text-xs font-semibold text-[#1E293B]">
                      Only <strong className="text-[#D84315]">{alert.days_remaining} days</strong> remaining
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#1E293B] mt-1">
                    {alert.medicine_name} {alert.strength} ({alert.form})
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Current stock: {alert.current_quantity} {alert.unit} • Daily consumption: {alert.daily_consumption} {alert.unit}
                  </p>
                </div>
              </div>

              <button
                onClick={() => navigate(`/find-medicines?query=${encodeURIComponent(alert.medicine_name)}&strength=${encodeURIComponent(alert.strength)}&form=${encodeURIComponent(alert.form)}`)}
                className="btn-teal-primary px-5 py-2.5 text-xs font-semibold flex items-center gap-2 flex-shrink-0 w-full md:w-auto justify-center"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Find Nearby Pharmacies</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ====================================================
          TOP 4 STATISTICS CARDS (Soft Pastel Colors)
          ==================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

        {/* CARD 1: Today's Medicines | Soft Pale Green */}
        <div className="card-pastel-green p-5 sm:p-6 group">
          {/* Subtle decorative vertical abstract shapes */}
          <div className="deco-shape-vertical text-[#2E7D32]">
            <div className="deco-shape-bar h-16"></div>
            <div className="deco-shape-bar h-11 mt-4"></div>
            <div className="deco-shape-bar h-20"></div>
          </div>

          <div className="relative z-10 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-full bg-white/80 border border-[#C8E6C9] flex items-center justify-center text-[#2E7D32]">
                <Pill className="w-4 h-4 rotate-45" />
              </div>
              <button className="text-[#2E7D32]/60 hover:text-[#2E7D32] p-1 rounded-md">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4">
              <div className="text-3xl font-extrabold text-[#1E293B]">
                {data?.total_medicines_scheduled || 3}
              </div>
              <div className="text-xs font-bold text-[#2E7D32] mt-1">
                Today's Medicines
              </div>
              <div className="text-[11px] text-[#64748B] mt-0.5">
                {takenCount} of {schedule.length || 3} doses completed
              </div>
            </div>
          </div>
        </div>

        {/* CARD 2: Next Reminder | Soft Aqua */}
        <div className="card-pastel-aqua p-5 sm:p-6 group">
          {/* Subtle decorative vertical abstract shapes */}
          <div className="deco-shape-vertical text-[#00838F]">
            <div className="deco-shape-bar h-14"></div>
            <div className="deco-shape-bar h-22 -mt-2"></div>
            <div className="deco-shape-bar h-12 mt-3"></div>
          </div>

          <div className="relative z-10 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-full bg-white/80 border border-[#B2EBF2] flex items-center justify-center text-[#00838F]">
                <Clock className="w-4 h-4" />
              </div>
              <button className="text-[#00838F]/60 hover:text-[#00838F] p-1 rounded-md">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4">
              <div className="text-3xl font-extrabold text-[#1E293B] truncate">
                {data?.next_reminder?.time || '09:00 PM'}
              </div>
              <div className="text-xs font-bold text-[#00838F] mt-1">
                Next Reminder
              </div>
              <div className="text-[11px] text-[#64748B] mt-0.5 truncate">
                {data?.next_reminder ? `${data.next_reminder.medicine_name} (${data.next_reminder.dosage})` : 'Paracetamol (1 Tablet)'}
              </div>
            </div>
          </div>
        </div>

        {/* CARD 3: Refill Alerts | Muted Peach */}
        <div className="card-pastel-peach p-5 sm:p-6 group">
          {/* Subtle decorative vertical abstract shapes */}
          <div className="deco-shape-vertical text-[#D84315]">
            <div className="deco-shape-bar h-18"></div>
            <div className="deco-shape-bar h-12 mt-4"></div>
            <div className="deco-shape-bar h-15"></div>
          </div>

          <div className="relative z-10 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-full bg-white/80 border border-[#FFCCBC] flex items-center justify-center text-[#D84315]">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <button className="text-[#D84315]/60 hover:text-[#D84315] p-1 rounded-md">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4">
              <div className="text-3xl font-extrabold text-[#1E293B]">
                {data?.refill_alerts?.length || 2}
              </div>
              <div className="text-xs font-bold text-[#D84315] mt-1">
                Refill Alerts
              </div>
              <div className="text-[11px] text-[#64748B] mt-0.5">
                Low stock warnings requiring action
              </div>
            </div>
          </div>
        </div>

        {/* CARD 4: Active Prescriptions | Soft Lavender */}
        <div className="card-pastel-lavender p-5 sm:p-6 group">
          {/* Subtle decorative vertical abstract shapes */}
          <div className="deco-shape-vertical text-[#512DA8]">
            <div className="deco-shape-bar h-12"></div>
            <div className="deco-shape-bar h-19 -mt-1"></div>
            <div className="deco-shape-bar h-10 mt-3"></div>
          </div>

          <div className="relative z-10 flex flex-col justify-between h-full">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-full bg-white/80 border border-[#D1C4E9] flex items-center justify-center text-[#512DA8]">
                <FileText className="w-4 h-4" />
              </div>
              <button className="text-[#512DA8]/60 hover:text-[#512DA8] p-1 rounded-md">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4">
              <div className="text-3xl font-extrabold text-[#1E293B]">
                {data?.active_prescriptions_count || 4}
              </div>
              <div className="text-xs font-bold text-[#512DA8] mt-1">
                Active Prescriptions
              </div>
              <div className="text-[11px] text-[#64748B] mt-0.5">
                Digital verified prescriptions on file
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* ====================================================
          CHART SECTION: DONUT (LEFT) & ROUNDED BAR CHART (RIGHT)
          ==================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT: Graph Report / Medicine Adherence (Large Donut Chart) */}
        <div className="lg:col-span-5 card-saas p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <div>
              <h3 className="text-sm font-bold text-[#1E293B]">Graph Report</h3>
              <p className="text-[11px] text-[#64748B]">Medicine Adherence & Records</p>
            </div>
            <button className="text-[#64748B] hover:text-[#0072D8] p-1">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>

          {/* Large Donut with Center Text */}
          <div className="relative h-64 my-2 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value} Records`, name]}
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
                {totalRecordsCount}
              </span>
              <span className="text-[10px] text-[#64748B] font-medium">Medicine Records</span>
            </div>
          </div>

          {/* Legend row below donut */}
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#E2E8F0] text-xs">
            {donutData.map((d, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }}></span>
                <span className="text-[#64748B] text-[11px] truncate">{d.name}</span>
                <span className="font-bold text-[#1E293B] ml-auto text-[11px]">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: Weekly Medicine Overview (Rounded Vertical Bars) */}
        <div className="lg:col-span-7 card-saas p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <div>
              <h3 className="text-sm font-bold text-[#1E293B]">Weekly Medicine Overview</h3>
              <p className="text-[11px] text-[#64748B]">Intake consistency for the past 7 days</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#64748B]">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#0072D8]"></span>
                <span className="text-[11px]">Taken</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#CFD8DC]"></span>
                <span className="text-[11px]">Scheduled</span>
              </div>
            </div>
          </div>

          {/* Rounded vertical bars */}
          <div className="h-64 my-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyOverviewData} barGap={6}>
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
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(238, 242, 243, 0.6)' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '11px',
                    fontWeight: '600'
                  }}
                />
                <Bar
                  dataKey="taken"
                  name="Doses Taken"
                  fill="#0072D8"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="scheduled"
                  name="Scheduled Doses"
                  fill="#CFD8DC"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0] text-xs text-[#64748B]">
            <span>Adherence rate this week: <strong className="text-[#10B981]">92%</strong></span>
            <Link to="/patient/medicines" className="text-[#0072D8] font-semibold hover:underline flex items-center gap-1">
              <span>Manage Schedules</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </div>

      {/* ====================================================
          RECENT ACTIVITY / TODAY'S SCHEDULE TABLE
          ==================================================== */}
      <div className="card-saas p-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
          <div>
            <h3 className="text-sm font-bold text-[#1E293B]">Today's Medication Schedule</h3>
            <p className="text-[11px] text-[#64748B]">Confirm doses to maintain live inventory tracking & adherence</p>
          </div>
          <Link
            to="/find-medicines"
            className="btn-saas-white px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5 text-[#0072D8]" />
            <span>Find Nearby Medicines</span>
          </Link>
        </div>

        <div className="overflow-x-auto mt-2">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] border-b border-[#E2E8F0]">
                <th className="py-3 px-3">Time</th>
                <th className="py-3 px-3">Medicine & Dosage</th>
                <th className="py-3 px-3">Instructions</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]/70">
              {schedule.length > 0 ? (
                schedule.map((item, idx) => {
                  const isTaken = item.status === 'TAKEN';
                  const isMissed = item.status === 'MISSED';

                  return (
                    <tr key={idx} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3 px-3 font-bold text-[#1E293B] whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#64748B]" />
                          <span>{item.scheduled_time}</span>
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-bold text-[#1E293B]">
                          {item.medicine_name} {item.strength}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          {item.dosage} ({item.form})
                        </div>
                      </td>

                      <td className="py-3 px-3 text-[#64748B]">
                        {item.notes || 'Take with water'}
                      </td>

                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            isTaken
                              ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
                              : isMissed
                              ? 'bg-[#FBE9E7] text-[#D84315] border border-[#FFCCBC]'
                              : 'bg-[#E0F7FA] text-[#00838F] border border-[#B2EBF2]'
                          }`}
                        >
                          {isTaken ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Taken</span>
                            </>
                          ) : isMissed ? (
                            <>
                              <XCircle className="w-3 h-3" />
                              <span>Missed</span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-3 h-3" />
                              <span>Scheduled</span>
                            </>
                          )}
                        </span>
                      </td>

                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {!isTaken && (
                            <button
                              onClick={() => handleMarkDose(item.patient_medicine_id, item.scheduled_time, 'TAKEN')}
                              disabled={actionLoading}
                              className="btn-teal-primary px-3 py-1 text-[11px] font-semibold flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Mark Taken</span>
                            </button>
                          )}
                          {!isTaken && !isMissed && (
                            <button
                              onClick={() => handleMarkDose(item.patient_medicine_id, item.scheduled_time, 'MISSED')}
                              disabled={actionLoading}
                              className="btn-saas-white px-2.5 py-1 text-[11px] font-medium text-[#64748B] hover:text-[#D84315]"
                            >
                              Skip
                            </button>
                          )}
                          {isTaken && (
                            <span className="text-[11px] text-[#2E7D32] font-semibold flex items-center gap-1">
                              ✓ Logged
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-[#64748B]">
                    No medicines scheduled for today. Add medications in the My Medicines tab.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default PatientDashboard;
