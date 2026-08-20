import React from 'react';
import { UserRole } from '../types/ui';
import { 
  Building2, 
  ShieldCheck, 
  UserCheck, 
  Car, 
  Plus, 
  DollarSign, 
  FileSpreadsheet, 
  Layers
} from 'lucide-react';

interface HeaderProps {
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  onOpenNewTrip: () => void;
  onOpenNewSubmission: () => void;
  onOpenCreateBatch: () => void;
  onOpenTaxAudit: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  setCurrentRole,
  onOpenNewTrip,
  onOpenNewSubmission,
  onOpenCreateBatch,
  onOpenTaxAudit,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand & Organization */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Car className="h-5 w-5 text-slate-950 font-bold" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-lg text-white">MileageFlow</span>
                <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Enterprise
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                <span>Acme Global Tech Enterprise (US-West)</span>
              </div>
            </div>
          </div>

          {/* Center Metric Tickers */}
          <div className="hidden lg:flex items-center gap-6 text-xs">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
              <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-400">2026 IRS Benchmark:</span>
              <span className="font-semibold text-emerald-400">$0.670 / mi</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-400" />
              <span className="text-slate-400">Audit Compliance:</span>
              <span className="font-semibold text-teal-300">99.8% Passing</span>
            </div>
          </div>

          {/* Right Controls: Role Switcher & Action Buttons */}
          <div className="flex items-center gap-3">
            {/* Role Switcher */}
            <div className="flex items-center bg-slate-800/90 rounded-lg p-1 border border-slate-700">
              <span className="text-[11px] text-slate-400 px-2 font-medium flex items-center gap-1">
                <UserCheck className="h-3 w-3 text-slate-400" />
                Role:
              </span>
              <select
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value as UserRole)}
                className="bg-slate-900 text-xs font-semibold text-white px-2.5 py-1 rounded border border-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-400 cursor-pointer"
              >
                <option value="EMPLOYEE">Employee (Submitter)</option>
                <option value="MANAGER">Direct Manager (Reviewer)</option>
                <option value="FINANCE">Finance & Payroll Director</option>
                <option value="COMPLIANCE_ADMIN">Compliance & Audit Officer</option>
              </select>
            </div>

            {/* Quick Action Button */}
            {currentRole === 'EMPLOYEE' && (
              <div className="flex items-center gap-2">
                <button
                  onClick={onOpenNewTrip}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition shadow-sm cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Log Trip
                </button>
                <button
                  onClick={onOpenNewSubmission}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs border border-slate-700 transition cursor-pointer"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
                  New Report
                </button>
              </div>
            )}

            {currentRole === 'FINANCE' && (
              <button
                onClick={onOpenCreateBatch}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition shadow-sm cursor-pointer"
              >
                <DollarSign className="h-3.5 w-3.5" />
                Create ACH Batch
              </button>
            )}

            {currentRole === 'COMPLIANCE_ADMIN' && (
              <button
                onClick={onOpenTaxAudit}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-xs transition shadow-sm cursor-pointer"
              >
                <Layers className="h-3.5 w-3.5" />
                IRS Tax Export
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
