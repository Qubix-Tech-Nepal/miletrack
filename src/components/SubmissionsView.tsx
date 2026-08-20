import React, { useState } from 'react';
import { MockSubmission, UserRole, SubmissionStatus } from '../types/ui';
import { 
  FileSpreadsheet, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  DollarSign, 
  User, 
  Calendar, 
  Plus, 
  ArrowRight, 
  AlertCircle,
  FileCheck,
  Send,
  MessageSquare
} from 'lucide-react';

interface SubmissionsViewProps {
  submissions: MockSubmission[];
  currentRole: UserRole;
  onOpenNewSubmission: () => void;
  onUpdateStatus: (submissionId: string, newStatus: SubmissionStatus, note?: string) => void;
}

export const SubmissionsView: React.FC<SubmissionsViewProps> = ({
  submissions,
  currentRole,
  onOpenNewSubmission,
  onUpdateStatus,
}) => {
  const [selectedSub, setSelectedSub] = useState<MockSubmission | null>(submissions[0] || null);
  const [reviewNote, setReviewNote] = useState('');

  const getStatusBadge = (status: SubmissionStatus) => {
    switch (status) {
      case 'PAID':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Paid & Reimbursed
          </span>
        );
      case 'FINANCE_APPROVED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-100 text-teal-800">
            <FileCheck className="h-3.5 w-3.5" />
            Finance Approved
          </span>
        );
      case 'MANAGER_APPROVED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Manager Approved
          </span>
        );
      case 'SUBMITTED':
      case 'UNDER_REVIEW':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <Clock className="h-3.5 w-3.5" />
            Under Review
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
            <XCircle className="h-3.5 w-3.5" />
            Revision Required
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            Draft
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & New Report Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Mileage Reimbursement Submissions</h1>
          <p className="text-xs text-slate-500">
            Multi-tiered managerial review, policy validation, and finance payout pipeline
          </p>
        </div>

        {currentRole === 'EMPLOYEE' && (
          <button
            onClick={onOpenNewSubmission}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition shadow-sm cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create Reimbursement Report
          </button>
        )}
      </div>

      {/* Main Grid: Submissions Table & Interactive Review Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Submissions List */}
        <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="divide-y divide-slate-100">
            {submissions.map((sub) => {
              const isSelected = selectedSub?.id === sub.id;
              return (
                <div
                  key={sub.id}
                  onClick={() => setSelectedSub(sub)}
                  className={`p-5 hover:bg-emerald-50/40 cursor-pointer transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isSelected ? 'bg-emerald-50/70 border-l-4 border-emerald-500' : ''
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{sub.reportNumber}</span>
                      <span className="text-slate-400">•</span>
                      <span className="text-xs text-slate-600 font-medium">{sub.title}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <img
                          src={sub.submitterAvatar}
                          alt={sub.submitterName}
                          className="h-5 w-5 rounded-full object-cover border border-slate-200"
                        />
                        <span className="font-medium text-slate-700">{sub.submitterName}</span>
                      </div>
                      <div className="flex items-center gap-1 text-slate-500">
                        <Calendar className="h-3 w-3" />
                        <span>{sub.periodStart} to {sub.periodEnd}</span>
                      </div>
                      <div className="flex items-center gap-1 text-slate-500">
                        <span>{sub.tripCount} Trips ({sub.totalDistance} mi)</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0">
                    <div className="text-base font-bold text-slate-900">${sub.totalAmount.toFixed(2)} USD</div>
                    {getStatusBadge(sub.status)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: Detailed Workflow & Action Controls */}
        {selectedSub ? (
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                  Report Lifecycle
                </span>
                <h3 className="text-sm font-bold text-slate-900">{selectedSub.reportNumber}</h3>
              </div>
              {getStatusBadge(selectedSub.status)}
            </div>

            {/* Approval Progress Stepper */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-900">Multi-Tier Approval Pipeline:</div>
              <div className="space-y-2.5 text-xs">
                {/* Step 1: Submitter */}
                <div className="flex items-start gap-2.5">
                  <div className="h-5 w-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    ✓
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">Submitted by {selectedSub.submitterName}</div>
                    <div className="text-[10px] text-slate-500">{selectedSub.periodStart}</div>
                  </div>
                </div>

                {/* Step 2: Manager Review */}
                <div className="flex items-start gap-2.5">
                  <div className={`h-5 w-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5 ${
                    selectedSub.status === 'MANAGER_APPROVED' || selectedSub.status === 'FINANCE_APPROVED' || selectedSub.status === 'PAID'
                      ? 'bg-emerald-500 text-slate-950'
                      : selectedSub.status === 'REJECTED'
                      ? 'bg-rose-500 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}>
                    {selectedSub.status === 'MANAGER_APPROVED' || selectedSub.status === 'FINANCE_APPROVED' || selectedSub.status === 'PAID' ? '✓' : '2'}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">Manager Policy Sign-off</div>
                    <div className="text-[10px] text-slate-500">
                      {selectedSub.managerApprovedAt ? `Approved ${new Date(selectedSub.managerApprovedAt).toLocaleDateString()}` : 'Pending Manager Review'}
                    </div>
                  </div>
                </div>

                {/* Step 3: Finance Payout */}
                <div className="flex items-start gap-2.5">
                  <div className={`h-5 w-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5 ${
                    selectedSub.status === 'PAID' || selectedSub.status === 'FINANCE_APPROVED'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-200 text-slate-600'
                  }`}>
                    {selectedSub.status === 'PAID' ? '✓' : '3'}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">Finance & ACH Payout</div>
                    <div className="text-[10px] text-slate-500">
                      {selectedSub.paidAt ? `Paid in ACH Batch ${new Date(selectedSub.paidAt).toLocaleDateString()}` : 'Queued for next disbursement cycle'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Financial Summary Card */}
            <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Total Mileage:</span>
                <span className="font-medium text-white">{selectedSub.totalDistance} miles</span>
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Statutory IRS Rate:</span>
                <span className="font-medium text-white">$0.670 / mi</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-slate-800">
                <span>Total Reimbursable:</span>
                <span className="text-emerald-400">${selectedSub.totalAmount.toFixed(2)} USD</span>
              </div>
            </div>

            {/* Role Action Controls */}
            <div className="space-y-3 pt-2">
              {currentRole === 'MANAGER' && selectedSub.status === 'SUBMITTED' && (
                <div className="space-y-2">
                  <button
                    onClick={() => onUpdateStatus(selectedSub.id, 'MANAGER_APPROVED')}
                    className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve as Manager
                  </button>
                  <button
                    onClick={() => onUpdateStatus(selectedSub.id, 'REJECTED', 'Please clarify weekend travel rationale')}
                    className="w-full py-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-rose-700 font-semibold text-xs border border-slate-200 transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <XCircle className="h-4 w-4" />
                    Request Revision
                  </button>
                </div>
              )}

              {currentRole === 'FINANCE' && selectedSub.status === 'MANAGER_APPROVED' && (
                <div className="space-y-2">
                  <button
                    onClick={() => onUpdateStatus(selectedSub.id, 'PAID')}
                    className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <DollarSign className="h-4 w-4" />
                    Authorize & Disburse Payout
                  </button>
                </div>
              )}

              {selectedSub.notes && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                  <div className="font-semibold text-slate-900 mb-1 flex items-center gap-1">
                    <MessageSquare className="h-3 w-3 text-slate-500" />
                    Submitter Notes
                  </div>
                  {selectedSub.notes}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
