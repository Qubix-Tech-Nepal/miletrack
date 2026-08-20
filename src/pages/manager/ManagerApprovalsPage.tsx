import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare,
  AlertTriangle,
  FileSpreadsheet,
  Check,
  X,
  ArrowRight,
  Search,
  User,
  MapPin,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';

export function ManagerApprovalsPage() {
  const { submissions, managerApproveSubmission, managerRejectSubmission } = useData();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  // Manager queue: submissions in SUBMITTED state
  const pendingApprovals = submissions.filter((s) => s.status === 'SUBMITTED');
  const pastApprovals = submissions.filter((s) => s.status !== 'SUBMITTED' && s.status !== 'DRAFT');

  const handleQuickApprove = async (id: string) => {
    await managerApproveSubmission(id, 'Manager verified and approved for disbursement review.');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Manager Approval Queue
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
              {pendingApprovals.length} Pending
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Review submitted team travel claims, verify business substantiation, and audit anomaly flags.
          </p>
        </div>
      </div>

      {/* Pending Review Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckSquare className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Pending Manager Review ({pendingApprovals.length})</h2>
          </div>
        </div>

        {pendingApprovals.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={CheckSquare}
              title="All Approvals Cleared"
              description="There are no expense claims currently waiting for manager sign-off."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">Report Number & Title</th>
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4 text-center">Trips</th>
                  <th className="py-3 px-4 text-right">Distance</th>
                  <th className="py-3 px-4 text-right">Claim Amount</th>
                  <th className="py-3 px-4 text-center">Policy Flags</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingApprovals.map((sub) => {
                  const totalFlags = sub.items.reduce((acc, i) => acc + (i.trip.flags?.length || 0), 0);

                  return (
                    <tr key={sub.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-3 px-4 max-w-xs">
                        <Link
                          to={`/app/submissions/${sub.id}`}
                          className="font-bold text-slate-900 hover:text-indigo-600 block"
                        >
                          {sub.reportNumber}
                        </Link>
                        <div className="text-slate-600 truncate">{sub.title}</div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{sub.submitterName}</div>
                        <div className="text-[10px] text-slate-400">{sub.submitterRole}</div>
                      </td>
                      <td className="py-3 px-4 text-center font-medium text-slate-700 whitespace-nowrap">
                        {sub.items.length} line item(s)
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-900 whitespace-nowrap">
                        {sub.totalDistance.toFixed(1)} mi
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                        ${sub.totalReimbursementAmount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        {totalFlags > 0 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            <AlertTriangle className="w-3 h-3" />
                            <span>{totalFlags} Flag(s)</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-emerald-600 font-semibold">Clean</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                        <Link
                          to={`/app/submissions/${sub.id}`}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
                        >
                          Inspect
                        </Link>
                        <button
                          onClick={() => handleQuickApprove(sub.id)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                        >
                          Approve
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Historical Approvals */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900">Recent Processed Reports ({pastApprovals.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Report Number</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4 text-right">Distance</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pastApprovals.slice(0, 5).map((sub) => (
                <tr key={sub.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-4 font-bold text-slate-900">
                    <Link to={`/app/submissions/${sub.id}`} className="hover:text-indigo-600">
                      {sub.reportNumber}
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-slate-700 font-medium">{sub.submitterName}</td>
                  <td className="py-3 px-4 text-right font-medium">{sub.totalDistance.toFixed(1)} mi</td>
                  <td className="py-3 px-4 text-right font-bold">${sub.totalReimbursementAmount.toFixed(2)}</td>
                  <td className="py-3 px-4 text-center">
                    <StatusBadge status={sub.status} type="submission" />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      to={`/app/submissions/${sub.id}`}
                      className="text-indigo-600 font-semibold hover:text-indigo-700"
                    >
                      View Report
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
