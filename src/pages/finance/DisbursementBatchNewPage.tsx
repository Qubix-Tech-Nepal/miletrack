import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Landmark, ArrowLeft, FileSpreadsheet } from 'lucide-react';
import { useData } from '../../context/DataContext';

export function DisbursementBatchNewPage() {
  const { submissions, createBatch } = useData();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState<'DIRECT_DEPOSIT_ACH' | 'CORPORATE_PAYROLL' | 'WIRE_TRANSFER'>('DIRECT_DEPOSIT_ACH');
  const [selectedReportIds, setSelectedReportIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reports eligible for batching: status is FINANCE_APPROVED
  const eligibleReports = submissions.filter((s) => s.status === 'FINANCE_APPROVED');

  const toggleReport = (id: string) => {
    setSelectedReportIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const selectedReports = eligibleReports.filter((r) => selectedReportIds.includes(r.id));
  const totalPayable = selectedReports.reduce((acc, r) => acc + r.totalReimbursementAmount, 0);

  const handleCreateBatch = async () => {
    if (selectedReportIds.length === 0) {
      alert('Please select at least one finance-approved report to include in this batch.');
      return;
    }

    setIsSubmitting(true);
    try {
      const newBatch = await createBatch({
        paymentMethod,
        submissionIds: selectedReportIds,
        exportFormat: 'ACH_NACHA',
      });
      navigate(`/app/finance/batches/${newBatch.id}`);
    } catch (err: any) {
      alert(err.message || 'Failed to create batch');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex items-center space-x-3">
        <Link
          to="/app/finance/batches"
          className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Create ACH Disbursement Batch
          </h1>
          <p className="text-xs text-slate-500">
            Package approved reports for NACHA file generation or ERP direct deposit sync
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Batch Config & Report Selection */}
        <div className="lg:col-span-2 space-y-6">
          {/* Method Selection */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-teal-600 flex items-center gap-1.5">
              <Landmark className="w-4 h-4" />
              <span>Disbursement Settings</span>
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Disbursement Rail / Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              >
                <option value="DIRECT_DEPOSIT_ACH">NACHA ACH Direct Deposit (Standard 2-Day)</option>
                <option value="CORPORATE_PAYROLL">Payroll Direct Sync (ADP / Workday / Gusto)</option>
                <option value="WIRE_TRANSFER">Accounts Payable Wire Transfer Run</option>
              </select>
            </div>
          </div>

          {/* Select Reports */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-teal-600 flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4" />
                <span>Finance-Approved Reports ({selectedReportIds.length} Selected)</span>
              </h2>
              {eligibleReports.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (selectedReportIds.length === eligibleReports.length) {
                      setSelectedReportIds([]);
                    } else {
                      setSelectedReportIds(eligibleReports.map((r) => r.id));
                    }
                  }}
                  className="text-xs font-semibold text-teal-600 hover:text-teal-700"
                >
                  {selectedReportIds.length === eligibleReports.length ? 'Deselect All' : 'Select All'}
                </button>
              )}
            </div>

            {eligibleReports.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 bg-slate-50 rounded-xl">
                No finance-approved reports currently waiting for batch payment. Please approve pending reports in the Finance workspace first.
              </div>
            ) : (
              <div className="space-y-2 max-h-[350px] overflow-y-auto">
                {eligibleReports.map((rep) => {
                  const isSelected = selectedReportIds.includes(rep.id);
                  return (
                    <div
                      key={rep.id}
                      onClick={() => toggleReport(rep.id)}
                      className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'border-teal-500 bg-teal-50/30'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="mt-1 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
                        />
                        <div>
                          <div className="font-semibold text-xs text-slate-900">
                            {rep.reportNumber} • {rep.submitterName}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate max-w-md">
                            {rep.title} ({rep.totalDistance.toFixed(1)} mi)
                          </div>
                        </div>
                      </div>

                      <div className="text-right whitespace-nowrap pl-3">
                        <div className="font-extrabold text-xs text-slate-900">
                          ${rep.totalReimbursementAmount.toFixed(2)}
                        </div>
                        <div className="text-[10px] text-teal-600 font-semibold">
                          Finance Approved
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Summary & Execute */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Batch Payout Summary
            </h3>

            <div className="space-y-3 pb-4 border-b border-slate-100 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Selected Reports</span>
                <span className="font-semibold text-slate-900">{selectedReportIds.length}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Payout Rails</span>
                <span className="font-semibold text-slate-900">NACHA ACH Direct</span>
              </div>
            </div>

            {/* Total */}
            <div className="bg-slate-900 text-white p-5 rounded-2xl">
              <span className="text-[11px] text-slate-400 block font-medium">
                Total Batch Disbursement
              </span>
              <div className="text-3xl font-extrabold text-emerald-400 mt-0.5">
                ${totalPayable.toFixed(2)}
              </div>
              <span className="text-[10px] text-slate-400 block mt-1">
                Direct bank disbursement batch
              </span>
            </div>

            <button
              type="button"
              onClick={handleCreateBatch}
              disabled={isSubmitting || selectedReportIds.length === 0}
              className="w-full py-3 px-4 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 transition shadow-xs disabled:opacity-50"
            >
              {isSubmitting ? 'Creating Batch...' : 'Generate ACH Batch Record'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
