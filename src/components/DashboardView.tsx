import React from 'react';
import { 
  MockTrip, 
  MockSubmission, 
  UserRole 
} from '../types/ui';
import { 
  Compass, 
  DollarSign, 
  Clock, 
  ShieldCheck, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  Calendar, 
  ArrowUpRight,
  Leaf,
  FileText,
  ChevronRight
} from 'lucide-react';

interface DashboardViewProps {
  currentRole: UserRole;
  trips: MockTrip[];
  submissions: MockSubmission[];
  onNavigateTab: (tabId: string) => void;
  onOpenNewTrip: () => void;
  onOpenNewSubmission: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentRole,
  trips,
  submissions,
  onNavigateTab,
  onOpenNewTrip,
  onOpenNewSubmission,
}) => {
  // Compute Key Metrics
  const totalBusinessMiles = trips.reduce((acc, t) => acc + t.finalBillableDistance, 0);
  const totalReimbursementValue = trips.reduce((acc, t) => acc + t.reimbursementAmount, 0);
  const pendingSubmissions = submissions.filter((s) => s.status === 'SUBMITTED' || s.status === 'MANAGER_APPROVED');
  const pendingAmount = pendingSubmissions.reduce((acc, s) => acc + s.totalAmount, 0);
  const flaggedTrips = trips.filter((t) => t.flags && t.flags.length > 0);
  const evMiles = trips
    .filter((t) => t.vehicleName.includes('Tesla') || t.vehicleName.includes('Lightning'))
    .reduce((acc, t) => acc + t.finalBillableDistance, 0);
  const carbonSavedKg = (evMiles * 0.404).toFixed(1); // Standard kg CO2 saved per EV mile

  return (
    <div className="space-y-6">
      {/* Top Banner with Role-Specific Overview */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-6 text-white border border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {currentRole === 'EMPLOYEE' && 'Employee Portal'}
              {currentRole === 'MANAGER' && 'Manager Approval Center'}
              {currentRole === 'FINANCE' && 'Finance & Treasury Hub'}
              {currentRole === 'COMPLIANCE_ADMIN' && 'Compliance & Audit Console'}
            </span>
            <span className="text-xs text-slate-400">Current Period: Aug 1 - Aug 31, 2026</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {currentRole === 'EMPLOYEE' && 'Welcome back, Sarah'}
            {currentRole === 'MANAGER' && 'Team Expense & Travel Approvals'}
            {currentRole === 'FINANCE' && 'Disbursement & General Ledger Overview'}
            {currentRole === 'COMPLIANCE_ADMIN' && 'IRS & Regulatory Compliance Dashboard'}
          </h1>
          <p className="text-sm text-slate-300">
            {currentRole === 'EMPLOYEE' && 'You have 1 draft trip and $144.58 in reimbursable business travel submitted this cycle.'}
            {currentRole === 'MANAGER' && 'There are 2 expense reports awaiting your managerial review and mileage policy sign-off.'}
            {currentRole === 'FINANCE' && '1 batch is ready for ACH payout generation. Total approved queue: $70.62.'}
            {currentRole === 'COMPLIANCE_ADMIN' && 'All 2026 tax records meet IRS Rev. Proc. 2019-46 cryptographic audit standards.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {currentRole === 'EMPLOYEE' && (
            <>
              <button
                onClick={onOpenNewTrip}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition shadow-md shadow-emerald-500/20 flex items-center gap-2 cursor-pointer"
              >
                <Compass className="h-4 w-4" />
                Record Trip
              </button>
              <button
                onClick={onOpenNewSubmission}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm border border-slate-700 transition flex items-center gap-2 cursor-pointer"
              >
                <FileText className="h-4 w-4 text-emerald-400" />
                Submit Report
              </button>
            </>
          )}
          {currentRole === 'MANAGER' && (
            <button
              onClick={() => onNavigateTab('submissions')}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition shadow-md shadow-emerald-500/20 flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Review Pending Queue ({pendingSubmissions.length})
            </button>
          )}
          {currentRole === 'FINANCE' && (
            <button
              onClick={() => onNavigateTab('disbursements')}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition shadow-md shadow-emerald-500/20 flex items-center gap-2 cursor-pointer"
            >
              <DollarSign className="h-4 w-4" />
              Process ACH Batch
            </button>
          )}
          {currentRole === 'COMPLIANCE_ADMIN' && (
            <button
              onClick={() => onNavigateTab('tax-audit')}
              className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm transition shadow-md shadow-teal-500/20 flex items-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              Inspect Audit Log Hashes
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Business Mileage (YTD)</span>
            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Compass className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{totalBusinessMiles.toFixed(1)}</span>
            <span className="text-xs font-medium text-slate-500">miles</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>+18.4% vs prior month</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Reimbursable</span>
            <div className="h-9 w-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">${totalReimbursementValue.toFixed(2)}</span>
            <span className="text-xs font-medium text-slate-500">USD</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <span>Rate: $0.670/mi IRS Benchmark</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Approval Queue</span>
            <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">${pendingAmount.toFixed(2)}</span>
            <span className="text-xs font-medium text-slate-500">({pendingSubmissions.length} reports)</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-700 font-medium">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>{flaggedTrips.length} trip flagged for policy note</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">ESG Fleet Sustainability</span>
            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Leaf className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-600">{carbonSavedKg}</span>
            <span className="text-xs font-medium text-slate-500">kg CO₂ offset</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
            <span>{((evMiles / (totalBusinessMiles || 1)) * 100).toFixed(0)}% Zero-Emission Electric</span>
          </div>
        </div>
      </div>

      {/* Main Content Split: Recent Trips & Approval Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Logged Trips */}
        <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Business Trips</h2>
              <p className="text-xs text-slate-500">Audited routes with automated commute & tax rate calculations</p>
            </div>
            <button
              onClick={() => onNavigateTab('trips')}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
            >
              View All
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {trips.slice(0, 4).map((trip) => (
              <div key={trip.id} className="py-3.5 flex items-center justify-between hover:bg-slate-50/60 rounded-xl px-2.5 transition">
                <div className="space-y-1 max-w-md">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-900">{trip.businessPurpose}</span>
                    {trip.flags.length > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-medium flex items-center gap-1">
                        <AlertTriangle className="h-2.5 w-2.5" />
                        {trip.flags[0].code}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Calendar className="h-3 w-3" />
                    <span>{trip.tripDate}</span>
                    <span>•</span>
                    <span className="truncate max-w-[200px]">{trip.destinationAddress}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm font-bold text-slate-900">${trip.reimbursementAmount.toFixed(2)}</div>
                  <div className="text-xs text-slate-500">{trip.finalBillableDistance} mi @ ${trip.ratePerUnit}/mi</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Quick Workflow Queue */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Active Reports</h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {submissions.length} Total
              </span>
            </div>

            <div className="space-y-3">
              {submissions.map((sub) => (
                <div 
                  key={sub.id} 
                  onClick={() => onNavigateTab('submissions')}
                  className="p-3 rounded-xl border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/30 cursor-pointer transition flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{sub.reportNumber}</span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        sub.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' :
                        sub.status === 'MANAGER_APPROVED' ? 'bg-teal-100 text-teal-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {sub.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 truncate max-w-[180px]">{sub.title}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-900">${sub.totalAmount.toFixed(2)}</span>
                    <ChevronRight className="h-4 w-4 text-slate-400 ml-auto mt-1" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Next ACH Scheduled:</span>
              <span className="font-semibold text-slate-900">Friday, 17:00 PST</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
