import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Car,
  Calendar,
  Building2,
  AlertTriangle,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Edit,
  Trash2,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { StatusBadge } from '../../components/common/StatusBadge';

export function TripDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { getTrip, deleteTrip, createSubmission } = useData();
  const navigate = useNavigate();

  const trip = getTrip(id || '');

  if (!trip) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
        <h2 className="text-base font-bold text-slate-900 mb-2">Trip Not Found</h2>
        <p className="text-xs text-slate-500 mb-4">The requested trip record could not be found or has been removed.</p>
        <Link to="/app/trips" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to trips</span>
        </Link>
      </div>
    );
  }

  const handleDelete = async () => {
    if (window.confirm('Delete this draft trip?')) {
      await deleteTrip(trip.id);
      navigate('/app/trips');
    }
  };

  const handleCreateReport = async () => {
    try {
      const sub = await createSubmission({
        title: `Claim for Trip on ${trip.tripDate}`,
        tripIds: [trip.id],
      });
      navigate(`/app/submissions/${sub.id}`);
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-3">
          <Link
            to="/app/trips"
            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Trip #{trip.id}</h1>
              <StatusBadge status={trip.status} type="trip" />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Logged on {new Date(trip.createdAt).toLocaleDateString()} by {trip.driverName}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {trip.status === 'DRAFT' && (
            <>
              <button
                onClick={handleCreateReport}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Create Expense Report</span>
              </button>
              <Link
                to={`/app/trips/${trip.id}/edit`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Edit</span>
              </Link>
              <button
                onClick={handleDelete}
                className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl border border-slate-200"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}

          {trip.submittedReportId && (
            <Link
              to={`/app/submissions/${trip.submittedReportId}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs transition"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>View Associated Report</span>
            </Link>
          )}
        </div>
      </div>

      {/* Grid: Details & Financials */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols */}
        <div className="lg:col-span-2 space-y-6">
          {/* Route & Substantiation */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              <span>Route & Substantiation Details</span>
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 block mb-0.5">Origin Address</span>
                <span className="font-semibold text-slate-900">{trip.originAddress}</span>
              </div>

              {trip.waypoints && trip.waypoints.length > 0 && (
                <div className="pl-3 border-l-2 border-indigo-200 space-y-2 py-1">
                  <span className="text-slate-400 block text-[11px]">En-Route Stops:</span>
                  {trip.waypoints.map((wp, i) => (
                    <div key={i} className="font-medium text-slate-800">
                      Stop {wp.order}: {wp.address}
                    </div>
                  ))}
                </div>
              )}

              <div>
                <span className="text-slate-400 block mb-0.5">Destination Address</span>
                <span className="font-semibold text-slate-900">{trip.destinationAddress}</span>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <span className="text-slate-400 block mb-0.5">Business Purpose (Section 162 Substantiation)</span>
                <p className="text-slate-800 font-medium leading-relaxed bg-slate-50 p-3 rounded-xl">
                  {trip.businessPurpose}
                </p>
              </div>
            </div>
          </div>

          {/* Vehicle & Cost Center */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
              <Car className="w-4 h-4" />
              <span>Vehicle & Accounting Classification</span>
            </h2>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block mb-0.5">Assigned Vehicle</span>
                <span className="font-semibold text-slate-900">{trip.vehicleName || 'Primary Vehicle'}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Project Cost Center</span>
                <span className="font-semibold text-slate-900">{trip.projectCostCenterCode || 'General Business'}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Date of Travel</span>
                <span className="font-semibold text-slate-900">{trip.tripDate}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Travel Mode</span>
                <span className="font-semibold text-slate-900">
                  {trip.isRoundTrip ? 'Round Trip (2x)' : 'One Way'}
                </span>
              </div>
            </div>
          </div>

          {/* Policy Flags & Anomaly Audit */}
          {trip.flags.length > 0 && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Policy Evaluation & Anomaly Flags</span>
              </h2>

              <div className="space-y-3">
                {trip.flags.map((flg) => (
                  <div
                    key={flg.id}
                    className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-900 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{flg.ruleKey}</span>
                      <StatusBadge status={flg.severity} type="flag" className="text-[10px]" />
                    </div>
                    <p className="text-amber-800 text-[11px] leading-relaxed">{flg.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right 1 Col: Financial Snapshot */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Mileage & Reimbursement Breakdown
            </h3>

            <div className="space-y-3 pb-4 border-b border-slate-100 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Gross Routed Distance</span>
                <span className="font-semibold text-slate-900">
                  {(trip.routedDistance ? trip.routedDistance * (trip.isRoundTrip ? 2 : 1) : trip.finalBillableDistance).toFixed(1)} mi
                </span>
              </div>

              {trip.commuteDeductionDistance > 0 && (
                <div className="flex justify-between text-amber-700">
                  <span>Commute Offset Deducted</span>
                  <span className="font-semibold">-{trip.commuteDeductionDistance.toFixed(1)} mi</span>
                </div>
              )}

              <div className="flex justify-between text-slate-900 font-bold pt-2 border-t border-slate-100">
                <span>Final Billable Distance</span>
                <span className="text-indigo-600 font-bold">{trip.finalBillableDistance.toFixed(1)} mi</span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Statutory Mileage Rate</span>
                <span className="font-semibold text-slate-900">${trip.ratePerUnit.toFixed(2)} / mi</span>
              </div>
            </div>

            {/* Total */}
            <div className="bg-slate-900 text-white p-5 rounded-2xl">
              <span className="text-[11px] text-slate-400 block font-medium">Reimbursement Amount</span>
              <div className="text-3xl font-extrabold text-emerald-400 mt-0.5">
                ${trip.reimbursementAmount.toFixed(2)}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">
                Accountable Plan IRS Section 162 Compliant
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TripEditPage() {
  const { id } = useParams<{ id: string }>();
  const { getTrip, updateTrip, vehicles, costCenters, activeEffectiveRate } = useData();
  const navigate = useNavigate();

  const trip = getTrip(id || '');

  const [formData, setFormData] = useState({
    originAddress: trip?.originAddress || '',
    destinationAddress: trip?.destinationAddress || '',
    businessPurpose: trip?.businessPurpose || '',
    manualDistance: trip?.manualDistance || 15.0,
    commuteDeductionDistance: trip?.commuteDeductionDistance || 0,
    isRoundTrip: trip?.isRoundTrip || false,
    projectCostCenterId: trip?.projectCostCenterId || '',
    vehicleProfileId: trip?.vehicleProfileId || '',
  });

  if (!trip) {
    return <div className="p-8 text-center text-xs text-slate-500">Trip record not found</div>;
  }

  if (trip.status !== 'DRAFT' && trip.status !== 'ATTACHED') {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
        <h2 className="text-sm font-bold text-slate-900 mb-2">Locked Record</h2>
        <p className="text-xs text-slate-500 mb-4">
          Cannot edit trip in state '{trip.status}'. Trips attached to submitted or paid reports are immutable.
        </p>
        <Link to={`/app/trips/${trip.id}`} className="text-xs font-semibold text-indigo-600">
          Return to Trip Details
        </Link>
      </div>
    );
  }

  const grossDist = formData.manualDistance * (formData.isRoundTrip ? 2 : 1);
  const finalBillable = Math.max(0, grossDist - formData.commuteDeductionDistance);
  const totalAmt = Math.round(finalBillable * activeEffectiveRate * 100) / 100;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateTrip(trip.id, {
      ...formData,
      finalBillableDistance: finalBillable,
      reimbursementAmount: totalAmt,
    });
    navigate(`/app/trips/${trip.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center space-x-3">
        <Link
          to={`/app/trips/${trip.id}`}
          className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-xl font-bold text-slate-900">Edit Draft Trip #{trip.id}</h1>
      </div>

      <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Origin Address</label>
          <input
            type="text"
            required
            value={formData.originAddress}
            onChange={(e) => setFormData({ ...formData, originAddress: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Destination Address</label>
          <input
            type="text"
            required
            value={formData.destinationAddress}
            onChange={(e) => setFormData({ ...formData, destinationAddress: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Business Purpose</label>
          <textarea
            required
            rows={2}
            value={formData.businessPurpose}
            onChange={(e) => setFormData({ ...formData, businessPurpose: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">One-Way Distance (mi)</label>
            <input
              type="number"
              step="0.1"
              value={formData.manualDistance}
              onChange={(e) => setFormData({ ...formData, manualDistance: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Commute Deduction (mi)</label>
            <input
              type="number"
              step="0.1"
              value={formData.commuteDeductionDistance}
              onChange={(e) => setFormData({ ...formData, commuteDeductionDistance: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
            />
          </div>
        </div>

        <div className="flex items-center pt-2">
          <label className="flex items-center text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={formData.isRoundTrip}
              onChange={(e) => setFormData({ ...formData, isRoundTrip: e.target.checked })}
              className="h-4 w-4 text-indigo-600 rounded"
            />
            <span className="ml-2">Round Trip</span>
          </label>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end space-x-3">
          <Link
            to={`/app/trips/${trip.id}`}
            className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-xl"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
