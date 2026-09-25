import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle2, XCircle, Clock, Volume2, Pill } from 'lucide-react';
import { patientAPI } from '../services/api';

export const InAppReminderModal = ({ reminder, onActionComplete }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (reminder && reminder.status === 'PENDING') {
      // Auto-trigger the reminder notification after a brief delay
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [reminder]);

  if (!isOpen || !reminder) return null;

  const handleStatus = async (status) => {
    setSubmitting(true);
    try {
      await patientAPI.logIntake(
        reminder.patient_medicine_id,
        reminder.time,
        status
      );
      setIsOpen(false);
      if (onActionComplete) onActionComplete();
    } catch (e) {
      console.error('Failed to log reminder intake:', e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full animate-in fade-in slide-in-from-bottom-5">
      <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-5 shadow-2xl border border-[#CBD5E1] relative overflow-hidden">
        
        {/* Subtle decorative accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#0072D8]"></div>

        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#EBF4FD] flex items-center justify-center text-[#0072D8] animate-bounce">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0072D8]">In-App Reminder</span>
              <h4 className="text-sm font-bold text-[#1E293B] leading-tight">Scheduled Dose Ready</h4>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-[#64748B] hover:text-[#1E293B] text-xs p-1"
          >
            ✕
          </button>
        </div>

        <div className="bg-[#F8FAFC] rounded-2xl p-3.5 mb-4 border border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-1">
            <div className="font-bold text-[#1E293B] text-sm flex items-center gap-1.5">
              <Pill className="w-4 h-4 text-[#0072D8]" />
              {reminder.medicine_name} {reminder.strength}
            </div>
            <span className="text-[11px] font-semibold text-[#0072D8] px-2 py-0.5 rounded-md bg-white border border-[#CBD5E1]">
              {reminder.form}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs text-[#64748B] mt-2">
            <span>Dose: <strong className="text-[#1E293B]">{reminder.dosage}</strong></span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#0072D8]" />
              {reminder.time}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleStatus('TAKEN')}
            disabled={submitting}
            className="flex-1 py-2.5 px-3 rounded-xl bg-[#0072D8] hover:bg-[#005CB0] text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-soft transition-all active:scale-95 disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Mark Taken</span>
          </button>

          <button
            onClick={() => handleStatus('MISSED')}
            disabled={submitting}
            className="py-2.5 px-3 rounded-xl bg-[#E2E8F0] hover:bg-[#CBD5E1] text-[#1E293B] font-medium text-xs flex items-center justify-center gap-1 transition-all active:scale-95 disabled:opacity-50"
          >
            <XCircle className="w-4 h-4 text-[#64748B]" />
            <span>Skip Dose</span>
          </button>
        </div>

        <div className="mt-2 text-center text-[10px] text-ayuva-gray/80">
          Active in-app reminder. Stored in dosage history.
        </div>
      </div>
    </div>
  );
};
