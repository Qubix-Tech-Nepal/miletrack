import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  PlusCircle,
  Search,
  Filter,
  Car,
  AlertTriangle,
  FileSpreadsheet,
  CheckCircle2,
  Trash2,
  Edit,
  ArrowRight,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { TripStatus } from '../../types/app';

export function TripsListPage() {
  const { trips, deleteTrip, createSubmission } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedTripIds, setSelectedTripIds] = useState<string[]>([]);
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  // Filter trips
  const filteredTrips = trips.filter((trip) => {
    const matchesStatus = statusFilter === 'ALL' || trip.status === statusFilter;
    const matchesSearch =
      trip.originAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.destinationAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.businessPurpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (trip.projectCostCenterCode && trip.projectCostCenterCode.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const toggleSelectTrip = (id: string) => {
    setSelectedTripIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateReportFromSelected = async () => {
    if (selectedTripIds.length === 0) return;
    setIsSubmittingReport(true);
    try {
      const newSub = await createSubmission({
        title: `Expense Claim (${selectedTripIds.length} Trips) - ${new Date().toLocaleDateString()}`,
        tripIds: selectedTripIds,
      });
      navigate(`/app/submissions/${newSub.id}`);
    } catch (err: any) {
      alert(err.message || 'Failed to create report');
    } finally {
      setIsSubmittingReport(false);
    }
  };

  const handleDeleteDraft = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this draft trip?')) {
      await deleteTrip(id);
      setSelectedTripIds((prev) => prev.filter((item) => item !== id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Business Trip Logs</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track, audit, and substantiate all business mileage for accountable plan reimbursement.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {selectedTripIds.length > 0 && (
            <button
              onClick={handleCreateReportFromSelected}
              disabled={isSubmittingReport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Create Report ({selectedTripIds.length})</span>
            </button>
          )}
          <Link
            to="/app/trips/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs transition"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Log New Trip</span>
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search address, purpose, cost center..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
          />
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 text-xs">
          {['ALL', 'DRAFT', 'ATTACHED', 'LOCKED', 'SETTLED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition shrink-0 ${
                statusFilter === st
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Trips Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredTrips.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={MapPin}
              title="No Trips Found"
              description="No trip records matched your current filters."
              actionLabel="Log New Trip"
              onAction={() => navigate('/app/trips/new')}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4 w-10">
                    <input
                      type="checkbox"
                      checked={
                        filteredTrips.filter((t) => t.status === 'DRAFT').length > 0 &&
                        selectedTripIds.length === filteredTrips.filter((t) => t.status === 'DRAFT').length
                      }
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTripIds(filteredTrips.filter((t) => t.status === 'DRAFT').map((t) => t.id));
                        } else {
                          setSelectedTripIds([]);
                        }
                      }}
                      className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                    />
                  </th>
                  <th className="py-3 px-4">Date & Mode</th>
                  <th className="py-3 px-4">Origin & Destination</th>
                  <th className="py-3 px-4">Purpose & Cost Center</th>
                  <th className="py-3 px-4 text-right">Distance</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTrips.map((trip) => {
                  const isSelectable = trip.status === 'DRAFT';
                  const isSelected = selectedTripIds.includes(trip.id);

                  return (
                    <tr
                      key={trip.id}
                      className={`hover:bg-slate-50/60 transition ${isSelected ? 'bg-indigo-50/30' : ''}`}
                    >
                      <td className="py-3 px-4">
                        {isSelectable && (
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectTrip(trip.id)}
                            className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                          />
                        )}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                        <Link to={`/app/trips/${trip.id}`} className="hover:text-indigo-600 font-bold block">
                          {trip.tripDate}
                        </Link>
                        {trip.isRoundTrip && (
                          <span className="inline-block text-[10px] text-indigo-600 font-semibold bg-indigo-50 px-1.5 py-0.2 rounded mt-0.5">
                            Round Trip
                          </span>
                        )}
                        {trip.flags.length > 0 && (
                          <div className="flex items-center gap-1 text-[10px] text-amber-600 font-medium mt-0.5">
                            <AlertTriangle className="w-3 h-3" />
                            <span>{trip.flags.length} flag(s)</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-semibold text-slate-900 truncate">
                          {trip.destinationAddress}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          From: {trip.originAddress}
                        </div>
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <div className="text-slate-800 font-medium truncate">{trip.businessPurpose}</div>
                        {trip.projectCostCenterCode && (
                          <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                            {trip.projectCostCenterCode}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-900 whitespace-nowrap">
                        <div className="font-bold">{trip.finalBillableDistance.toFixed(1)} mi</div>
                        {trip.commuteDeductionDistance > 0 && (
                          <div className="text-[10px] text-amber-600">
                            -{trip.commuteDeductionDistance} mi commute
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                        ${trip.reimbursementAmount.toFixed(2)}
                        <div className="text-[10px] font-normal text-slate-400">@ ${trip.ratePerUnit}/mi</div>
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <StatusBadge status={trip.status} type="trip" />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end space-x-2">
                          <Link
                            to={`/app/trips/${trip.id}`}
                            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
                            title="View Details"
                          >
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                          {trip.status === 'DRAFT' && (
                            <>
                              <Link
                                to={`/app/trips/${trip.id}/edit`}
                                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                title="Edit Draft"
                              >
                                <Edit className="w-4 h-4" />
                              </Link>
                              <button
                                onClick={() => handleDeleteDraft(trip.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                                title="Delete Draft"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
