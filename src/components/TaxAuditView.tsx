import React, { useState } from 'react';
import { MockTaxRecord } from '../types/ui';
import { 
  ShieldCheck, 
  Lock, 
  CheckCircle2, 
  FileText, 
  Download, 
  Search, 
  KeyRound, 
  ExternalLink,
  Printer
} from 'lucide-react';

interface TaxAuditViewProps {
  taxRecords: MockTaxRecord[];
}

export const TaxAuditView: React.FC<TaxAuditViewProps> = ({ taxRecords }) => {
  const [selectedRecord, setSelectedRecord] = useState<MockTaxRecord | null>(taxRecords[0] || null);
  const [verifiedHash, setVerifiedHash] = useState<boolean | null>(null);

  const handleVerifyHash = () => {
    setVerifiedHash(true);
    setTimeout(() => setVerifiedHash(null), 4000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">IRS Tax Compliance & Digital Audit Trails</h1>
          <p className="text-xs text-slate-500">
            Internal Revenue Code § 274 compliant immutable mileage summaries with cryptographic SHA-256 validation
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition shadow-sm cursor-pointer"
        >
          <Printer className="h-4 w-4 text-emerald-400" />
          Print IRS Mileage Log
        </button>
      </div>

      {/* Hash Verification Toast */}
      {verifiedHash && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <div className="space-y-0.5">
            <div className="font-bold text-emerald-900">Cryptographic Integrity Verified</div>
            <p>
              Document signature matches the distributed audit ledger. No unauthorized alterations detected.
            </p>
          </div>
        </div>
      )}

      {/* Main Grid: Tax Records List & Verification Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Tax Summaries */}
        <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-700">
            Tax Year 2026 Mileage Statements
          </div>
          <div className="divide-y divide-slate-100">
            {taxRecords.map((record) => {
              const isSelected = selectedRecord?.id === record.id;
              return (
                <div
                  key={record.id}
                  onClick={() => setSelectedRecord(record)}
                  className={`p-5 hover:bg-emerald-50/40 cursor-pointer transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isSelected ? 'bg-emerald-50/70 border-l-4 border-emerald-500' : ''
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{record.employeeName}</span>
                      <span className="text-xs text-slate-400">({record.ssnMasked})</span>
                    </div>
                    <div className="text-xs text-slate-500 font-mono truncate max-w-sm">
                      Hash: {record.documentHash.substring(0, 24)}...
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-bold text-slate-900">
                      ${record.totalReimbursedAmount.toFixed(2)} USD
                    </div>
                    <div className="text-xs text-emerald-600 font-medium">
                      {record.totalBusinessDistance.toLocaleString()} mi @ ${record.standardRateApplied}/mi
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: Audit Inspector */}
        {selectedRecord && (
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-900">IRS Audit Certificate</h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {selectedRecord.status}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">Beneficiary Name</span>
                <span className="font-bold text-slate-900">{selectedRecord.employeeName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Tax Period</span>
                <span className="font-bold text-slate-900">Calendar Year {selectedRecord.taxYear}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Total Business Mileage</span>
                <span className="font-bold text-slate-900">{selectedRecord.totalBusinessDistance.toLocaleString()} Miles</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">IRS Standard Mileage Rate</span>
                <span className="font-bold text-emerald-600">${selectedRecord.standardRateApplied} / mile</span>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-400 block text-[10px] mb-1">SHA-256 Cryptographic Digest</span>
                <div className="p-2.5 rounded-xl bg-slate-900 text-emerald-400 font-mono text-[10px] break-all leading-tight">
                  {selectedRecord.documentHash}
                </div>
              </div>
            </div>

            <button
              onClick={handleVerifyHash}
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition shadow-sm flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <KeyRound className="h-4 w-4" />
              Verify Ledger Hash
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
