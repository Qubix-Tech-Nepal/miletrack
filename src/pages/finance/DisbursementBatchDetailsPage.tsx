import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Landmark,
  ArrowLeft,
  CheckCircle2,
  FileSpreadsheet,
  Download,
  DollarSign,
  Lock,
  Play,
  FileText,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { StatusBadge } from '../../components/common/StatusBadge';

export function DisbursementBatchDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { getBatch, processBatchPayment } = useData();

  const [isExecuting, setIsExecuting] = useState(false);
  const [showNachaPreview, setShowNachaPreview] = useState(false);

  const batch = getBatch(id || '');

  if (!batch) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
        <h2 className="text-base font-bold text-slate-900 mb-2">Batch Not Found</h2>
        <p className="text-xs text-slate-500 mb-4">The requested ACH disbursement batch could not be found.</p>
        <Link to="/app/finance/batches" className="text-xs font-semibold text-teal-600">
          Back to batches
        </Link>
      </div>
    );
  }

  // Attached reports
  const attachedReports = batch.submissions || [];

  const handleExecute = async () => {
    if (window.confirm('Execute ACH payout? This will settle all attached reports and trips.')) {
      setIsExecuting(true);
      try {
        await processBatchPayment(batch.id, `ACH-SETTLE-${Date.now().toString(36).toUpperCase()}`);
      } finally {
        setIsExecuting(false);
      }
    }
  };

  // Generate NACHA Format Simulation
  const nachaLines = [
    `101 121000358 1941234567 ${new Date().toISOString().slice(2, 10).replace(/-/g, '')} 0930 A 094 101 ENTERPRISE MILEAGE CORP   `,
    `5200ENTERPRISE CORP   PPDREIMBURSE   ${new Date().toISOString().slice(2, 10).replace(/-/g, '')}   1121000350000001`,
    ...attachedReports.map((rep, idx) => {
      const cents = Math.round(rep.totalReimbursementAmount * 100).toString().padStart(10, '0');
      return `6221210003581234567890${cents}${rep.reportNumber.padEnd(15, ' ')}${rep.submitterName.slice(0, 22).padEnd(22, ' ')}  012100035000000${idx + 2}`;
    }),
    `820000000${attachedReports.length}000121000358000000000000${Math.round(batch.totalAmount * 100).toString().padStart(12, '0')}1941234567                         0000001`,
    `90000010000010000000${attachedReports.length}000121000358000000000000${Math.round(batch.totalAmount * 100).toString().padStart(12, '0')}                                       `,
  ].join('\n');

  const downloadNachaFile = () => {
    const blob = new Blob([nachaLines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ACH_${batch.batchNumber}_NACHA.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-3">
          <Link
            to="/app/finance/batches"
            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">{batch.batchNumber}</h1>
              <StatusBadge status={batch.status} type="submission" />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Created on {new Date(batch.createdAt).toLocaleDateString()} by {batch.creatorName}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowNachaPreview(!showNachaPreview)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
          >
            <FileText className="w-3.5 h-3.5 text-teal-600" />
            <span>{showNachaPreview ? 'Hide NACHA File' : 'Inspect NACHA File'}</span>
          </button>

          <button
            onClick={downloadNachaFile}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export ACH (.txt)</span>
          </button>

          {batch.status !== 'PAID' && (
            <button
              onClick={handleExecute}
              disabled={isExecuting}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-teal-600 text-white hover:bg-teal-700 shadow-xs transition disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isExecuting ? 'Settling...' : 'Execute ACH Payout'}</span>
            </button>
          )}
        </div>
      </div>

      {/* NACHA File Preview Viewer */}
      {showNachaPreview && (
        <div className="bg-slate-900 text-emerald-400 p-5 rounded-2xl font-mono text-[11px] shadow-sm space-y-2 overflow-x-auto border border-slate-800">
          <div className="flex justify-between items-center text-slate-400 text-xs pb-2 border-b border-slate-800">
            <span>Standard 94-Character NACHA ACH File Record Representation</span>
            <span>CCD / PPD Format</span>
          </div>
          <pre className="leading-relaxed whitespace-pre font-mono">{nachaLines}</pre>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Attached Reports */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-teal-600 flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4" />
                <span>Disbursement Line Items ({attachedReports.length} Reports)</span>
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Report Number</th>
                    <th className="py-3 px-4">Employee / Beneficiary</th>
                    <th className="py-3 px-4 text-right">Distance</th>
                    <th className="py-3 px-4 text-right">Disbursement Amount</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attachedReports.map((rep) => (
                    <tr key={rep.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        <Link to={`/app/submissions/${rep.id}`} className="hover:text-teal-600">
                          {rep.reportNumber}
                        </Link>
                        <div className="text-[11px] font-normal text-slate-500">{rep.title}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium whitespace-nowrap">
                        {rep.submitterName}
                      </td>
                      <td className="py-3 px-4 text-right font-medium whitespace-nowrap">
                        {rep.totalDistance.toFixed(1)} mi
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-slate-900 whitespace-nowrap">
                        ${rep.totalReimbursementAmount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <StatusBadge status={rep.status} type="submission" />
                      </td>
                    </tr>
                  ))}
                  {attachedReports.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-400 text-xs">
                        No submissions attached to this batch.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Batch Payout Summary */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Batch Settlement Value
            </h3>

            <div className="bg-slate-900 text-white p-5 rounded-2xl">
              <span className="text-[11px] text-slate-400 block font-medium">Disbursed Total</span>
              <div className="text-3xl font-extrabold text-emerald-400 mt-0.5">
                ${batch.totalAmount.toFixed(2)}
              </div>
              <div className="text-[10px] text-teal-300 mt-2 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>{batch.status === 'PAID' ? 'Settled & Paid via Direct Deposit' : 'Pending Bank File Execution'}</span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Method</span>
                <span className="font-semibold text-slate-900">{batch.paymentMethod.replace(/_/g, ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span>Currency</span>
                <span className="font-semibold text-slate-900">{batch.currency}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Reports</span>
                <span className="font-semibold text-slate-900">{attachedReports.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
