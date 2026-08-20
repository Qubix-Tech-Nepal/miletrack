import React from 'react';
import { TripStatus, SubmissionStatus, BatchStatus, FlagSeverity, AppRole } from '../../types/app';

interface StatusBadgeProps {
  status: TripStatus | SubmissionStatus | BatchStatus | FlagSeverity | AppRole | string;
  type?: 'trip' | 'submission' | 'batch' | 'flag' | 'role' | 'generic';
  className?: string;
}

export function StatusBadge({ status, type = 'generic', className = '' }: StatusBadgeProps) {
  let colorClasses = 'bg-slate-100 text-slate-700 border-slate-200';
  let label = status.replace(/_/g, ' ');

  // Submission Statuses
  if (status === 'DRAFT') {
    colorClasses = 'bg-slate-100 text-slate-700 border-slate-200';
  } else if (status === 'ATTACHED') {
    colorClasses = 'bg-blue-50 text-blue-700 border-blue-200';
  } else if (status === 'SUBMITTED' || status === 'UNDER_MANAGER_REVIEW' || status === 'UNDER_FINANCE_REVIEW') {
    colorClasses = 'bg-amber-50 text-amber-800 border-amber-200';
  } else if (status === 'MANAGER_APPROVED') {
    colorClasses = 'bg-indigo-50 text-indigo-700 border-indigo-200';
  } else if (status === 'FINANCE_APPROVED') {
    colorClasses = 'bg-teal-50 text-teal-800 border-teal-200';
  } else if (status === 'PROCESSING_PAYMENT' || status === 'EXPORTED') {
    colorClasses = 'bg-purple-50 text-purple-700 border-purple-200';
  } else if (status === 'PAID' || status === 'SETTLED' || status === 'APPROVED' || status === 'VERIFIED') {
    colorClasses = 'bg-emerald-50 text-emerald-800 border-emerald-200';
  } else if (status === 'REJECTED' || status === 'CANCELLED' || status === 'VOIDED' || status === 'FAILED') {
    colorClasses = 'bg-rose-50 text-rose-800 border-rose-200';
  } else if (status === 'LOCKED') {
    colorClasses = 'bg-blue-50 text-blue-800 border-blue-200';
  }

  // Flag Severities
  if (type === 'flag') {
    if (status === 'INFO') colorClasses = 'bg-sky-50 text-sky-700 border-sky-200';
    if (status === 'WARNING') colorClasses = 'bg-amber-50 text-amber-700 border-amber-200';
    if (status === 'FATAL') colorClasses = 'bg-red-50 text-red-700 border-red-200';
  }

  // Role badges
  if (type === 'role') {
    if (status === 'EMPLOYEE') colorClasses = 'bg-slate-100 text-slate-800 border-slate-300';
    if (status === 'MANAGER') colorClasses = 'bg-indigo-100 text-indigo-800 border-indigo-300';
    if (status === 'FINANCE') colorClasses = 'bg-emerald-100 text-emerald-800 border-emerald-300';
    if (status === 'COMPLIANCE_ADMIN') colorClasses = 'bg-amber-100 text-amber-800 border-amber-300';
    if (status === 'ORG_ADMIN') colorClasses = 'bg-purple-100 text-purple-800 border-purple-300';
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide uppercase border ${colorClasses} ${className}`}
    >
      {label}
    </span>
  );
}
