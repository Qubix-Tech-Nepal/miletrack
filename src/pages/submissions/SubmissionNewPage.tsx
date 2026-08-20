import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FileSpreadsheet,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  MapPin,
  Calendar,
  Lock,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';

export function SubmissionNewPage() {
  const { trips, createSubmission, submitSubmission, activeEffectiveRate } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState(
    `Mileage Claim - ${new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}`
  );
  const [periodStartDate, setPeriodStartDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
  );
  const [periodEndDate, setPeriodEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTripIds, setSelectedTripIds] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Eligible trips to attach: trips in DRAFT state
  const eligibleTrips = trips.filter((t) => t.status === 'DRAFT');

  const toggleTripSelection = (id: string) => {
    setSelectedTripIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedTrips = eligibleTrips.filter((t) => selectedTripIds.includes(t.id));
  const totalDistance = selectedTrips.reduce((s, t) => s + t.finalBillableDistance, 0);
  const totalReimbursement = selectedTrips.reduce((s, t) => s + t.reimbursementAmount, 0);

  const handleCreate = async (andSubmitImmediately: boolean) => {
    if (selectedTripIds.length === 0) {
      alert('Please select at least one trip to include in this report.');
      return;
    }
    if (!title.trim()) {
      alert('Please provide a report title.');
      return;
    }

    setIsSubmitting(true);
    try {
      const newSub = await createSubmission({
        title: title.trim(),
        periodStartDate,
        periodEndDate,
        tripIds: selectedTripIds,
        notes: notes.trim(),
      });

      if (andSubmitImmediately) {
        await submitSubmission(newSub.id);
      }

      navigate(`/app/submissions/${newSub.id}`);
    } catch (err: any) {
      alert(err.message || 'Failed to create report');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex items-center space-x-3">
        <Link
          to="/app/submissions"
          className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Create Reimbursement Report
          </h1>
          <p className="text-xs text-slate-500">
            Package verified business trips with frozen rate snapshot for managerial sign-off
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Report Info & Trip Selection */}
        <div className="lg:col-span-2 space-y-6">
          {/* Metadata */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4" />
              <span>Report Header Information</span>
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Report Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                placeholder="e.g., August 2026 Client Architecture Travel"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Period Start Date
                </label>
                <input
                  type="date"
                  value={periodStartDate}
                  onChange={(e) => setPeriodStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Period End Date
                </label>
                <input
                  type="date"
                  value={periodEndDate}
                  onChange={(e) => setPeriodEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Submission Notes & Justification
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                placeholder="Optional notes for approving manager..."
              />
            </div>
          </div>

          {/* Trip Selection */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                <span>Select Eligible Trips ({selectedTripIds.length} Selected)</span>
              </h2>
              {eligibleTrips.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (selectedTripIds.length === eligibleTrips.length) {
                      setSelectedTripIds([]);
                    } else {
                      setSelectedTripIds(eligibleTrips.map((t) => t.id));
                    }
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  {selectedTripIds.length === eligibleTrips.length ? 'Deselect All' : 'Select All'}
                </button>
              )}
            </div>

            {eligibleTrips.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl">
                No draft trips available. Please log new business trips first.
              </div>
            ) : (
              <div className="space-y-2 max-h-[350px] overflow-y-auto">
                {eligibleTrips.map((trip) => {
                  const isSelected = selectedTripIds.includes(trip.id);
                  return (
                    <div
                      key={trip.id}
                      onClick={() => toggleTripSelection(trip.id)}
                      className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-50/30'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}} // handled by div click
                          className="mt-1 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                        />
                        <div>
                          <div className="font-semibold text-xs text-slate-900">
                            {trip.tripDate} • {trip.destinationAddress}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate max-w-xs sm:max-w-md">
                            {trip.businessPurpose}
                          </div>
                        </div>
                      </div>

                      <div className="text-right whitespace-nowrap pl-3">
                        <div className="font-bold text-xs text-slate-900">
                          ${trip.reimbursementAmount.toFixed(2)}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {trip.finalBillableDistance.toFixed(1)} mi
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Summary & Actions */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Report Claim Summary
            </h3>

            <div className="space-y-3 pb-4 border-b border-slate-100 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Selected Line Items</span>
                <span className="font-semibold text-slate-900">{selectedTripIds.length} trips</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total Billable Distance</span>
                <span className="font-semibold text-slate-900">{totalDistance.toFixed(1)} mi</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Frozen Statutory Rate</span>
                <span className="font-semibold text-slate-900">${activeEffectiveRate.toFixed(2)} / mi</span>
              </div>
            </div>

            {/* Total Claim */}
            <div className="bg-slate-900 text-white p-5 rounded-2xl">
              <span className="text-[11px] text-slate-400 block font-medium">
                Total Reimbursement Claim
              </span>
              <div className="text-3xl font-extrabold text-emerald-400 mt-0.5">
                ${totalReimbursement.toFixed(2)}
              </div>
              <div className="flex items-center gap-1 text-[10px] text-indigo-300 mt-2">
                <Lock className="w-3 h-3" />
                <span>Rate snapshot freezes upon creation</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => handleCreate(true)}
                disabled={isSubmitting || selectedTripIds.length === 0}
                className="w-full py-3 px-4 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition shadow-xs disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Directly to Manager'}
              </button>

              <button
                type="button"
                onClick={() => handleCreate(false)}
                disabled={isSubmitting || selectedTripIds.length === 0}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition disabled:opacity-50"
              >
                Save as Draft Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
