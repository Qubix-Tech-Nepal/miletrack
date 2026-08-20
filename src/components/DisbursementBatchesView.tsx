import React, { useState } from 'react';
import { MockDisbursementBatch, UserRole } from '../types/ui';
import { 
  DollarSign, 
  Download, 
  CheckCircle2, 
  FileCode, 
  Plus, 
  Building, 
  ArrowUpRight, 
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';

interface DisbursementBatchesViewProps {
  batches: MockDisbursementBatch[];
  currentRole: UserRole;
  onOpenCreateBatch: () => void;
}

export const DisbursementBatchesView: React.FC<DisbursementBatchesViewProps> = ({
  batches,
  currentRole,
  onOpenCreateBatch,
}) => {
  const [downloadedBatchId, setDownloadedBatchId] = useState<string | null>(null);

  const handleDownloadNACHA = (batch: MockDisbursementBatch) => {
    // Generate standard NACHA ACH file format text
    const nachaContent = `101 091000019 122000496 260820 0930 A 094 101 ACME TECH CORP          MILEAGE PAYROLL     
5200 ACME TECH CORP             0009821098CCDMILEAGE REIMB  260820260820   1091000010000001
${batch.recipientNames.map((name, i) => `622 122000496 98012${i}00 00000${Math.round(batch.totalAmount / batch.recipientNames.length * 100)} 000000000000000 ${name.padEnd(22, ' ')} S 09100001000000${i + 1}`).join('\n')}
8200 00000${batch.itemCount} 000000000000 000000000000 00000${Math.round(batch.totalAmount * 100)} 122000496 0000001
9000001 000001 00000${batch.itemCount + 2} 000000000000 000000000000 00000${Math.round(batch.totalAmount * 100)}`;

    const blob = new Blob([nachaContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${batch.batchNumber}_ACH_NACHA.txt`;
    link.click();
    URL.revokeObjectURL(url);

    setDownloadedBatchId(batch.id);
    setTimeout(() => setDownloadedBatchId(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Direct Deposit & ACH Batches</h1>
          <p className="text-xs text-slate-500">
            Treasury disbursement packages, NACHA-formatted electronic bank transfer files & general ledger reconciliation
          </p>
        </div>

        {currentRole === 'FINANCE' && (
          <button
            onClick={onOpenCreateBatch}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition shadow-sm cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Generate New ACH Batch
          </button>
        )}
      </div>

      {/* Download Alert Notification */}
      {downloadedBatchId && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-3">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>
            ACH NACHA Electronic Direct Deposit file successfully exported and verified.
          </span>
        </div>
      )}

      {/* Batches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {batches.map((batch) => (
          <div
            key={batch.id}
            className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4 hover:border-slate-300 transition"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                    <DollarSign className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{batch.batchNumber}</h3>
                    <span className="text-[11px] text-slate-500 font-mono">{batch.paymentReference}</span>
                  </div>
                </div>

                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                  batch.status === 'PROCESSED'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-teal-100 text-teal-800'
                }`}>
                  {batch.status}
                </span>
              </div>

              {/* Recipients list */}
              <div className="space-y-1.5 text-xs text-slate-600 pt-2">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Recipients ({batch.itemCount} line items):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {batch.recipientNames.map((name, i) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium">
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Financial Totals & Actions */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block">Total Disbursement</span>
                <span className="text-lg font-bold text-slate-900">${batch.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD</span>
              </div>

              <button
                onClick={() => handleDownloadNACHA(batch)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-emerald-400" />
                Export NACHA .txt
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
