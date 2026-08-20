import React, { useState } from 'react';
import { MockSubmission, MockTrip } from '../types/ui';
import { X, FileSpreadsheet, CheckSquare, Square, Calendar } from 'lucide-react';

interface NewSubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  unassignedTrips: MockTrip[];
  onSaveSubmission: (submission: MockSubmission) => void;
}

export const NewSubmissionModal: React.FC<NewSubmissionModalProps> = ({
  isOpen,
  onClose,
  unassignedTrips,
  onSaveSubmission,
}) => {
  if (!isOpen) return null;

  const [title, setTitle] = useState('Late August Travel & Client On-sites');
  const [periodStart, setPeriodStart] = useState('2026-08-15');
  const [periodEnd, setPeriodEnd] = useState('2026-08-31');
  const [selectedTripIds, setSelectedTripIds] = useState<string[]>(unassignedTrips.map((t) => t.id));
  const [notes, setNotes] = useState('Includes data center maintenance and client roadmap sessions.');

  const toggleTrip = (id: string) => {
    if (selectedTripIds.includes(id)) {
      setSelectedTripIds(selectedTripIds.filter((tId) => tId !== id));
    } else {
      setSelectedTripIds([...selectedTripIds, id]);
    }
  };

  const selectedTrips = unassignedTrips.filter((t) => selectedTripIds.includes(t.id));
  const totalDist = selectedTrips.reduce((acc, t) => acc + t.finalBillableDistance, 0);
  const totalAmount = selectedTrips.reduce((acc, t) => acc + t.reimbursementAmount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || selectedTrips.length === 0) return;

    const newSub: MockSubmission = {
      id: `sub-${Date.now()}`,
      reportNumber: `REP-2026-${Math.floor(100 + Math.random() * 900)}`,
      title,
      submitterName: 'Sarah Jenkins',
      submitterRole: 'Staff Enterprise Architect',
      submitterAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      periodStart,
      periodEnd,
      status: 'SUBMITTED',
      tripCount: selectedTrips.length,
      totalDistance: totalDist,
      totalAmount,
      currency: 'USD',
      notes,
      trips: selectedTrips,
    };

    onSaveSubmission(newSub);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl max-w-xl w-full p-6 space-y-5 animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Create Reimbursement Report</h2>
              <p className="text-xs text-slate-500">Batch trips for managerial review and direct deposit approval</p>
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
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Report Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Period Start</label>
              <input
                type="date"
                value={periodStart}
                onChange={(e) => setPeriodStart(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Period End</label>
              <input
                type="date"
                value={periodEnd}
                onChange={(e) => setPeriodEnd(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none"
              />
            </div>
          </div>

          {/* Trips Selection List */}
          <div className="space-y-2">
            <label className="block font-semibold text-slate-700">Select Trips to Include ({selectedTrips.length})</label>
            <div className="max-h-48 overflow-y-auto space-y-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200">
              {unassignedTrips.map((trip) => {
                const isChecked = selectedTripIds.includes(trip.id);
                return (
                  <div
                    key={trip.id}
                    onClick={() => toggleTrip(trip.id)}
                    className="p-2.5 rounded-lg bg-white border border-slate-200/80 hover:border-emerald-300 cursor-pointer flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      {isChecked ? (
                        <CheckSquare className="h-4 w-4 text-emerald-600 shrink-0" />
                      ) : (
                        <Square className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                      <div>
                        <div className="font-semibold text-slate-900">{trip.businessPurpose}</div>
                        <div className="text-[10px] text-slate-500">{trip.tripDate} • {trip.finalBillableDistance} mi</div>
                      </div>
                    </div>
                    <div className="font-bold text-emerald-600">${trip.reimbursementAmount.toFixed(2)}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Manager Notes (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none"
            />
          </div>

          {/* Total Box */}
          <div className="p-3.5 rounded-2xl bg-slate-900 text-white flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total Submission Value</span>
              <div className="text-base font-bold text-emerald-400">
                ${totalAmount.toFixed(2)} USD ({totalDist.toFixed(1)} miles)
              </div>
            </div>
            <span className="text-[11px] text-slate-300">{selectedTrips.length} Trips</span>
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
              disabled={selectedTrips.length === 0}
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition shadow-sm cursor-pointer disabled:opacity-50"
            >
              Submit for Manager Review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
