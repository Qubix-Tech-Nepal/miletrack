import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Landmark, PlusCircle, ArrowRight } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';

export function DisbursementBatchesListPage() {
  const { batches } = useData();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            ACH Disbursement Batches
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Group finance-approved reimbursement reports into NACHA formatted ACH files and payroll direct deposit runs.
          </p>
        </div>

        <Link
          to="/app/finance/batches/new"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-teal-600 text-white hover:bg-teal-700 shadow-xs transition"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>New Disbursement Batch</span>
        </Link>
      </div>

      {/* Batches Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {batches.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={Landmark}
              title="No Disbursement Batches"
              description="Create a new payment batch from finance-approved expense reports."
              actionLabel="Create Batch"
              onAction={() => navigate('/app/finance/batches/new')}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Batch Number</th>
                  <th className="py-3 px-4">Method & Currency</th>
                  <th className="py-3 px-4 text-center">Reports Included</th>
                  <th className="py-3 px-4 text-right">Total Payable</th>
                  <th className="py-3 px-4 text-center">Execution Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batches.map((batch) => (
                  <tr key={batch.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      <Link to={`/app/finance/batches/${batch.id}`} className="hover:text-teal-600">
                        {batch.batchNumber}
                      </Link>
                      <div className="text-[10px] text-slate-400 font-normal">
                        Created {new Date(batch.createdAt).toLocaleDateString()} by {batch.creatorName}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium whitespace-nowrap">
                      {batch.paymentMethod.replace(/_/g, ' ')} ({batch.currency})
                    </td>
                    <td className="py-3 px-4 text-center font-medium text-slate-700 whitespace-nowrap">
                      {batch.submissions?.length || batch.itemCount || 0} reports
                    </td>
                    <td className="py-3 px-4 text-right font-extrabold text-slate-900 whitespace-nowrap">
                      ${batch.totalAmount.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <StatusBadge status={batch.status} type="submission" />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <Link
                        to={`/app/finance/batches/${batch.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-teal-600 hover:bg-teal-50 rounded-lg transition"
                      >
                        <span>Manage</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
