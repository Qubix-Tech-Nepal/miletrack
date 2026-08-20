import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  TrendingUp,
  FileSpreadsheet,
  PlusCircle,
  Car,
  AlertTriangle,
  ArrowRight,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';

export function DashboardPage() {
  const { user } = useAuth();
  const { trips, submissions, vehicles, activeEffectiveRate } = useData();

  // Metrics for user
  const userTrips = trips.filter((t) => !user || t.orgMemberId === user.id || t.driverName.includes(user.firstName));
  const draftTrips = userTrips.filter((t) => t.status === 'DRAFT');
  const settledTrips = userTrips.filter((t) => t.status === 'SETTLED');
  const lockedTrips = userTrips.filter((t) => t.status === 'LOCKED' || t.status === 'ATTACHED');

  const totalBillableMiles = userTrips.reduce((acc, t) => acc + t.finalBillableDistance, 0);
  const totalReimbursed = settledTrips.reduce((acc, t) => acc + t.reimbursementAmount, 0);
  const pendingReimbursement = userTrips
    .filter((t) => t.status !== 'SETTLED' && t.status !== 'VOIDED')
    .reduce((acc, t) => acc + t.reimbursementAmount, 0);

  const recentTrips = [...userTrips].slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Welcome back, {user?.firstName || 'Alex'}
            </h1>
            <StatusBadge status={user?.role || 'EMPLOYEE'} type="role" />
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {user?.organizationName} • IRS Standard Rate: <span className="font-semibold text-slate-700">${activeEffectiveRate.toFixed(2)}/mi</span>
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            to="/app/submissions/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-600" />
            <span>Create Report</span>
          </Link>
          <Link
            to="/app/trips/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs transition"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Log Business Trip</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Billable Distance</span>
            <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
              {totalBillableMiles.toFixed(1)} <span className="text-sm font-normal text-slate-500">mi</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
              <span className="text-indigo-600 font-semibold">{userTrips.length}</span> trips recorded
            </div>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Reimbursement</span>
            <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-amber-600 tracking-tight">
              ${pendingReimbursement.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {draftTrips.length} drafts • {lockedTrips.length} in review
            </div>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Settled & Paid YTD</span>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-emerald-600 tracking-tight">
              ${totalReimbursed.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Direct deposit ACH settled
            </div>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Fleet Vehicles</span>
            <div className="h-8 w-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
              <Car className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
              {vehicles.length}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Primary: {vehicles.find((v) => v.isPrimary)?.make} {vehicles.find((v) => v.isPrimary)?.model}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Trips & Submissions Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Trips Table (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">Recent Trip Activity</h2>
            </div>
            <Link
              to="/app/trips"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              <span>View all ({userTrips.length})</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {recentTrips.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={MapPin}
                title="No Trips Recorded"
                description="You have not logged any business travel trips yet."
                actionLabel="Log First Trip"
                onAction={() => {}}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Origin → Destination</th>
                    <th className="py-3 px-4 text-right">Distance</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentTrips.map((trip) => (
                    <tr key={trip.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                        <Link to={`/app/trips/${trip.id}`} className="hover:text-indigo-600 font-semibold">
                          {trip.tripDate}
                        </Link>
                        {trip.isRoundTrip && (
                          <span className="block text-[10px] text-indigo-600 font-medium">Round Trip</span>
                        )}
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-medium text-slate-800 truncate">{trip.destinationAddress}</div>
                        <div className="text-[10px] text-slate-400 truncate">{trip.businessPurpose}</div>
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-900 whitespace-nowrap">
                        {trip.finalBillableDistance.toFixed(1)} mi
                        {trip.commuteDeductionDistance > 0 && (
                          <span className="block text-[10px] text-amber-600">
                            -{trip.commuteDeductionDistance} mi commute
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-slate-900 whitespace-nowrap">
                        ${trip.reimbursementAmount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <StatusBadge status={trip.status} type="trip" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Sidebar: Quick Actions & Reports Summary */}
        <div className="space-y-6">
          {/* Submissions Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">Reimbursement Reports</h3>
              <Link to="/app/submissions" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                View all
              </Link>
            </div>

            <div className="space-y-3">
              {submissions.slice(0, 3).map((sub) => (
                <Link
                  key={sub.id}
                  to={`/app/submissions/${sub.id}`}
                  className="block p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/20 transition"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-slate-900">{sub.reportNumber}</span>
                    <StatusBadge status={sub.status} type="submission" className="text-[10px]" />
                  </div>
                  <div className="text-xs text-slate-600 truncate">{sub.title}</div>
                  <div className="flex justify-between items-center mt-2 text-[11px] text-slate-500 font-medium">
                    <span>{sub.totalDistance} mi</span>
                    <span className="font-bold text-slate-900">${sub.totalReimbursementAmount.toFixed(2)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Accountable Plan Compliance Banner */}
          <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-5 rounded-2xl shadow-sm">
            <div className="flex items-center space-x-2 text-indigo-300 text-xs font-semibold mb-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>IRS Accountable Plan</span>
            </div>
            <h4 className="text-sm font-bold mb-1">Non-Taxable Reimbursement Active</h4>
            <p className="text-xs text-indigo-200 leading-relaxed">
              Trips logged within 60 days with substantiated business purposes and commute offsets qualify for 100% tax-free reimbursement.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
