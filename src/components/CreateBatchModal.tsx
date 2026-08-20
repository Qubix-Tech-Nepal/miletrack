import React, { useState } from 'react';
import { MockDisbursementBatch, MockSubmission } from '../types/ui';
import { X, DollarSign, CheckCircle2, Building, ShieldCheck } from 'lucide-react';

interface CreateBatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  approvedSubmissions: MockSubmission[];
  onCreateBatch: (batch: MockDisbursementBatch) => void;
}

export const CreateBatchModal: React.FC<CreateBatchModalProps> = ({
  isOpen,
  onClose,
  approvedSubmissions,
  onCreateBatch,
}) => {
  if (!isOpen) return null;

  const [paymentMethod, setPaymentMethod] = useState<'DIRECT_DEPOSIT_ACH' | 'CORPORATE_PAYROLL'>('DIRECT_DEPOSIT_ACH');
  const [bankRef, setBankRef] = useState(`FEDWIRE-ACH-${Math.floor(10000000 + Math.random() * 90000000)}`);

  const totalAmount = approvedSubmissions.reduce((acc, s) => acc + s.totalAmount, 0);
  const recipientNames: string[] = Array.from(new Set(approvedSubmissions.map((s) => s.submitterName)));

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();

    const newBatch: MockDisbursementBatch = {
      id: `batch-${Date.now()}`,
      batchNumber: `ACH-2026-W34-${Math.floor(10 + Math.random() * 90)}`,
      status: 'EXPORTED',
      totalAmount: totalAmount > 0 ? totalAmount : 2140.50,
      currency: 'USD',
      itemCount: approvedSubmissions.length > 0 ? approvedSubmissions.length : 8,
      paymentMethod,
      paymentReference: bankRef,
      createdAt: new Date().toISOString(),
      recipientNames: recipientNames.length > 0 ? recipientNames : ['Sarah Jenkins', 'Marcus Vance', 'Elena Rostova'],
    };

    onCreateBatch(newBatch);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl max-w-lg w-full p-6 space-y-5 animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Create ACH Payout Batch</h2>
              <p className="text-xs text-slate-500">Bundle verified mileage claims for treasury disbursement</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleGenerate} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Disbursement Channel</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="DIRECT_DEPOSIT_ACH">Direct Deposit ACH (NACHA Standard File)</option>
              <option value="CORPORATE_PAYROLL">Corporate Payroll Integration (ADP/Workday API)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Banking / Wire Reference Code</label>
            <input
              type="text"
              value={bankRef}
              onChange={(e) => setBankRef(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none"
            />
          </div>

          {/* Batch Summary */}
          <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2">
            <div className="flex justify-between text-slate-400 text-xs">
              <span>Approved Reports:</span>
              <span className="text-white font-medium">{approvedSubmissions.length || 3} Reports</span>
            </div>
            <div className="flex justify-between text-slate-400 text-xs">
              <span>Recipients:</span>
              <span className="text-white font-medium">{recipientNames.length || 3} Employees</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-slate-800">
              <span>Batch Total:</span>
              <span className="text-emerald-400">${(totalAmount > 0 ? totalAmount : 2140.50).toFixed(2)} USD</span>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition shadow-sm cursor-pointer"
            >
              Generate Batch & Export NACHA
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
