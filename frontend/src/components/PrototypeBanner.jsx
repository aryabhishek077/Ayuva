import React from 'react';
import { AlertCircle, Info } from 'lucide-react';

export const PrototypeBanner = () => {
  return (
    <div className="bg-[#EBF4FD] border-b border-[#D0E2F9] px-4 py-2 text-xs text-[#334155]">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-[#0072D8] flex-shrink-0" />
          <span>
            <strong className="font-semibold text-[#0072D8]">Ayuva Prototype:</strong> Medicine inventory displayed is demonstration data. The confirmation workflow provides final verification. Reminders are part of the in-app reminder system.
          </span>
        </div>
        <div className="flex items-center gap-2 font-medium text-[#0072D8]">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Pharmacy Network Active</span>
        </div>
      </div>
    </div>
  );
};
