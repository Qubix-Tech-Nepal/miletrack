import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  DollarSign,
  Landmark,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  Download,
  PlusCircle,
  Building2,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { StatusBadge } from '../../components/common/StatusBadge';

export function FinanceDashboardPage() {
  const { submissions, batches, rates, activeEffectiveRate, financeApproveSubmission } = useData();
  const navigate = useNavigate();

  const financeQueue = submissions.filter((s) => s.status === 'MANAGER_APPROVED');
  const readyForBatching = submissions.filter((s) => s.status === 'FINANCE_APPROVED');
  const totalDisbursed = batches
    .filter((b) => b.status === 'PAID')
    .reduce((acc, b) => acc + b.totalAmount, 0);

  const pendingDisbursementAmount = readyForBatching.reduce((acc, s) => acc + s.totalReimbursementAmount, 0);

  const handleQuickFinanceApprove = async (id: string) => {
    await financeApproveSubmission(id, 'Finance verified compliant with Accountable Plan.');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Finance & Treasury Management
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200">
              IRS Accountable Plan Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            General Ledger reconciliation, statutory rate maintenance, and automated NACHA/ACH payment batches.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            to="/app/finance/batches/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-teal-600 text-white hover:bg-teal-700 shadow-xs transition"
          >
            <Landmark className="w-3.5 h-3.5" />
            <span>Create ACH Disbursement Batch</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Awaiting Finance Sign-off</span>
            <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900">{financeQueue.length} claims</div>
            <div className="text-[11px] text-slate-500 mt-1">Manager-approved reports</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Ready for Batch Payout</span>
            <div className="h-8 w-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
              <Landmark className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-teal-600">${pendingDisbursementAmount.toFixed(2)}</div>
            <div className="text-[11px] text-slate-500 mt-1">{readyForBatching.length} reports approved</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Settled & Paid YTD</span>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-emerald-600">${totalDisbursed.toFixed(2)}</div>
            <div className="text-[11px] text-slate-500 mt-1">Via direct ACH & payroll</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Effective Statutory Rate</span>
            <div className="h-8 w-8 rounded-lg bg-slate-50 text-slate-700 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900">${activeEffectiveRate.toFixed(2)} / mi</div>
            <div className="text-[11px] text-slate-500 mt-1">IRS 2026 Notice Benchmark</div>
          </div>
        </div>
      </div>

      {/* Finance Approval Queue & Active Batches */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 cols: Finance Queue */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FileSpreadsheet className="w-4 h-4 text-teal-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Pending Finance Verification ({financeQueue.length})
              </h2>
            </div>
            <Link
              to="/app/submissions"
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {financeQueue.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No reports currently waiting for finance sign-off.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="py-3 px-4">Report Number</th>
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4 text-right">Distance</th>
                    <th className="py-3 px-4 text-right">Claim</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {financeQueue.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        <Link to={`/app/submissions/${sub.id}`} className="hover:text-teal-600">
                          {sub.reportNumber}
                        </Link>
                        <div className="text-[11px] font-normal text-slate-500">{sub.title}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium whitespace-nowrap">
                        {sub.submitterName}
                      </td>
                      <td className="py-3 px-4 text-right font-medium whitespace-nowrap">
                        {sub.totalDistance.toFixed(1)} mi
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                        ${sub.totalReimbursementAmount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                        <Link
                          to={`/app/submissions/${sub.id}`}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                        >
                          Review
                        </Link>
                        <button
                          onClick={() => handleQuickFinanceApprove(sub.id)}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 shadow-xs"
                        >
                          Sign-off
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right 1 col: Recent Disbursement Batches */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">Disbursement Batches</h3>
              <Link to="/app/finance/batches" className="text-xs font-semibold text-teal-600 hover:text-teal-700">
                View all
              </Link>
            </div>

            <div className="space-y-3">
              {batches.slice(0, 3).map((b) => (
                <Link
                  key={b.id}
                  to={`/app/finance/batches/${b.id}`}
                  className="block p-3 rounded-xl border border-slate-100 hover:border-teal-200 hover:bg-teal-50/20 transition"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-900">{b.batchNumber}</span>
                    <StatusBadge status={b.status} type="submission" className="text-[10px]" />
                  </div>
                  <div className="flex justify-between items-center text-[11px] text-slate-500 font-medium mt-2">
                    <span>{(b.submissions?.length || b.itemCount || 0)} Claims • {b.paymentMethod.replace(/_/g, ' ')}</span>
                    <span className="font-bold text-slate-900">${b.totalAmount.toFixed(2)}</span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100">
              <Link
                to="/app/finance/batches/new"
                className="w-full py-2 flex items-center justify-center gap-1.5 text-xs font-bold rounded-xl bg-teal-50 text-teal-700 hover:bg-teal-100 transition"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Prepare Next ACH Batch</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
