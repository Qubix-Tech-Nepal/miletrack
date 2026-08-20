import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FileSpreadsheet,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Clock,
  User,
  DollarSign,
  Lock,
  Send,
  RotateCcw,
  Check,
  X,
  MapPin,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';

export function SubmissionDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const {
    getSubmission,
    submitSubmission,
    recallSubmission,
    managerApproveSubmission,
    managerRejectSubmission,
    financeApproveSubmission,
    financeRejectSubmission,
  } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [approvalNotes, setApprovalNotes] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const sub = getSubmission(id || '');

  if (!sub) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
        <h2 className="text-base font-bold text-slate-900 mb-2">Report Not Found</h2>
        <p className="text-xs text-slate-500 mb-4">The requested expense report could not be found.</p>
        <Link to="/app/submissions" className="text-xs font-semibold text-indigo-600">
          Back to reports
        </Link>
      </div>
    );
  }

  const isSubmitter = user && (user.id === sub.submitterMemberId || user.email === sub.submitterEmail);
  const isManager = user && (user.role === 'MANAGER' || user.role === 'ORG_ADMIN');
  const isFinance = user && (user.role === 'FINANCE' || user.role === 'ORG_ADMIN');

  const handleSubmit = async () => {
    setIsProcessing(true);
    try {
      await submitSubmission(sub.id);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRecall = async () => {
    setIsProcessing(true);
    try {
      await recallSubmission(sub.id);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManagerApprove = async () => {
    setIsProcessing(true);
    try {
      await managerApproveSubmission(sub.id, approvalNotes);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFinanceApprove = async () => {
    setIsProcessing(true);
    try {
      await financeApproveSubmission(sub.id, approvalNotes);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      alert('Please specify a rejection reason for the employee.');
      return;
    }
    setIsProcessing(true);
    try {
      if (sub.status === 'SUBMITTED') {
        await managerRejectSubmission(sub.id, rejectReason);
      } else if (sub.status === 'MANAGER_APPROVED') {
        await financeRejectSubmission(sub.id, rejectReason);
      }
      setShowRejectModal(false);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-3">
          <Link
            to="/app/submissions"
            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">{sub.reportNumber}</h1>
              <StatusBadge status={sub.status} type="submission" />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {sub.title} • Submitted by <span className="font-semibold text-slate-800">{sub.submitterName}</span>
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          {sub.status === 'DRAFT' && isSubmitter && (
            <button
              onClick={handleSubmit}
              disabled={isProcessing}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs transition"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit for Approval</span>
            </button>
          )}

          {sub.status === 'SUBMITTED' && isSubmitter && (
            <button
              onClick={handleRecall}
              disabled={isProcessing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Recall to Draft</span>
            </button>
          )}

          {/* Manager Actions */}
          {sub.status === 'SUBMITTED' && isManager && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowRejectModal(true)}
                disabled={isProcessing}
                className="px-3 py-2 text-xs font-semibold rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 transition"
              >
                Reject / Request Changes
              </button>
              <button
                onClick={handleManagerApprove}
                disabled={isProcessing}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs transition"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Manager Approve</span>
              </button>
            </div>
          )}

          {/* Finance Actions */}
          {sub.status === 'MANAGER_APPROVED' && isFinance && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowRejectModal(true)}
                disabled={isProcessing}
                className="px-3 py-2 text-xs font-semibold rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 transition"
              >
                Reject
              </button>
              <button
                onClick={handleFinanceApprove}
                disabled={isProcessing}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-teal-600 text-white hover:bg-teal-700 shadow-xs transition"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Finance Sign-Off</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Grid: Details, Line Items, and Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Line Items & Notes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Line Items Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4" />
                <span>Substantiated Line Items ({sub.items.length})</span>
              </h2>
              <span className="text-xs text-slate-500 font-medium">{sub.totalDistance.toFixed(1)} Total Miles</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Date & Route</th>
                    <th className="py-3 px-4">Business Purpose</th>
                    <th className="py-3 px-4 text-right">Distance</th>
                    <th className="py-3 px-4 text-right">Frozen Rate</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sub.items.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-3 px-4 max-w-xs">
                        <Link
                          to={`/app/trips/${item.tripId}`}
                          className="font-bold text-slate-900 hover:text-indigo-600 block"
                        >
                          {item.trip.tripDate}
                        </Link>
                        <div className="text-[11px] text-slate-500 truncate">
                          {item.trip.destinationAddress}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 max-w-xs truncate">
                        {item.trip.businessPurpose}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-900 whitespace-nowrap">
                        {item.billableDistanceSnapshot.toFixed(1)} mi
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-600 whitespace-nowrap">
                        ${item.rateValue.toFixed(2)}/mi
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                        ${item.calculatedAmount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Submitter Notes */}
          {sub.notes && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Submitter Notes
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl">
                {sub.notes}
              </p>
            </div>
          )}
        </div>

        {/* Right 1 Col: Summary & Approval Timeline */}
        <div className="space-y-6">
          {/* Claim Value Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Approved Claim
            </h3>

            <div className="bg-slate-900 text-white p-5 rounded-2xl">
              <span className="text-[11px] text-slate-400 block font-medium">Payable Reimbursement</span>
              <div className="text-3xl font-extrabold text-emerald-400 mt-0.5">
                ${sub.totalReimbursementAmount.toFixed(2)}
              </div>
              <div className="flex items-center gap-1 text-[10px] text-indigo-300 mt-2">
                <Lock className="w-3 h-3" />
                <span>IRS Section 162 Accountable Plan Frozen</span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Period</span>
                <span className="font-semibold text-slate-900">{sub.periodStartDate || 'N/A'} → {sub.periodEndDate || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span>Line Items</span>
                <span className="font-semibold text-slate-900">{sub.items.length} trips</span>
              </div>
              <div className="flex justify-between">
                <span>Mileage Total</span>
                <span className="font-semibold text-slate-900">{sub.totalDistance.toFixed(1)} mi</span>
              </div>
            </div>
          </div>

          {/* Immutable Approval History Timeline */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Workflow & Audit Timeline
            </h3>

            <div className="space-y-4 relative pl-4 before:absolute before:left-1 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {sub.approvalHistory.length === 0 ? (
                <div className="text-xs text-slate-400">No actions recorded yet.</div>
              ) : (
                sub.approvalHistory.map((event) => (
                  <div key={event.id} className="relative text-xs space-y-1">
                    <div className="absolute -left-4 top-0.5 h-2.5 w-2.5 rounded-full bg-indigo-600 ring-4 ring-white" />
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{event.action.replace(/_/g, ' ')}</span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(event.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px]">
                      By <span className="font-semibold text-slate-800">{event.actorName}</span> ({event.actorRole})
                    </p>
                    {event.notes && (
                      <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded-lg mt-1">
                        "{event.notes}"
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reject / Request Changes Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center space-x-2 text-rose-600 font-bold text-sm">
              <AlertTriangle className="w-5 h-5" />
              <span>Reject Expense Report</span>
            </div>
            <p className="text-xs text-slate-600">
              Provide a clear reason for the employee regarding why this report is being returned for corrections.
            </p>
            <textarea
              rows={3}
              required
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., Missing required client work order ticket for weekend travel..."
              className="w-full p-3 border border-slate-200 rounded-xl text-xs"
            />
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReject}
                disabled={isProcessing || !rejectReason.trim()}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
