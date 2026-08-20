import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  Car,
  Calendar,
  Clock,
  Building2,
  AlertTriangle,
  CheckCircle2,
  ArrowLeft,
  Plus,
  Trash2,
  Sparkles,
  Info,
  DollarSign,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { TripClassification } from '../../types/app';

export function TripNewPage() {
  const { createTrip, vehicles, costCenters, activeEffectiveRate, rates } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const primaryVehicle = vehicles.find((v) => v.isPrimary) || vehicles[0];

  const [formData, setFormData] = useState({
    tripDate: new Date().toISOString().split('T')[0],
    departureAt: '09:00',
    arrivalAt: '10:15',
    originAddress: 'HQ Campus, 500 Enterprise Way, San Jose, CA',
    destinationAddress: '',
    waypoints: [] as string[],
    businessPurpose: '',
    projectCostCenterId: costCenters[0]?.id || '',
    vehicleProfileId: primaryVehicle?.id || '',
    isRoundTrip: false,
    manualDistance: 18.5,
    commuteDeductionDistance: 0,
    classification: 'BUSINESS' as TripClassification,
    notes: '',
  });

  const [isCalculatingRoute, setIsCalculatingRoute] = useState(false);
  const [routedDistance, setRoutedDistance] = useState<number>(18.5);
  const [policyWarnings, setPolicyWarnings] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Selected vehicle & applicable rate
  const selectedVehicle = vehicles.find((v) => v.id === formData.vehicleProfileId) || primaryVehicle;
  const isEV = selectedVehicle?.fuelType === 'ELECTRIC';
  const applicableRate = isEV
    ? rates.find((r) => r.rateType === 'VEHICLE_SPECIFIC')?.ratePerUnit || activeEffectiveRate
    : activeEffectiveRate;

  // Auto detect commute if origin or destination has residence
  useEffect(() => {
    const isResidence =
      formData.originAddress.toLowerCase().includes('residence') ||
      formData.originAddress.toLowerCase().includes('home') ||
      formData.destinationAddress.toLowerCase().includes('residence') ||
      formData.destinationAddress.toLowerCase().includes('home');

    if (isResidence && formData.commuteDeductionDistance === 0) {
      setFormData((prev) => ({ ...prev, commuteDeductionDistance: 12.0 }));
    }
  }, [formData.originAddress, formData.destinationAddress]);

  // Real-time Policy Rule Checker
  useEffect(() => {
    const warnings: string[] = [];
    const day = new Date(formData.tripDate).getDay();
    if (day === 0 || day === 6) {
      warnings.push('Weekend travel detected: Policy #POL-03 requires secondary manager verification.');
    }

    const multiplier = formData.isRoundTrip ? 2 : 1;
    const grossDist = (routedDistance || formData.manualDistance) * multiplier;
    const finalDist = Math.max(0, grossDist - formData.commuteDeductionDistance);

    if (finalDist > 250) {
      warnings.push('Single day mileage exceeds 250 mi limit: Policy #POL-04 requires fuel/toll receipt substantiation.');
    }

    if (formData.commuteDeductionDistance > 0) {
      warnings.push(`Commute deduction active: ${formData.commuteDeductionDistance} mi deducted per Accountable Plan rules.`);
    }

    setPolicyWarnings(warnings);
  }, [formData.tripDate, formData.isRoundTrip, routedDistance, formData.manualDistance, formData.commuteDeductionDistance]);

  const calculateDistance = () => {
    setIsCalculatingRoute(true);
    setTimeout(() => {
      // Deterministic simulation based on destination length
      const baseDist = Math.max(5, (formData.destinationAddress.length * 0.9) % 65 + 8.2);
      const rounded = Math.round(baseDist * 10) / 10;
      setRoutedDistance(rounded);
      setFormData((prev) => ({ ...prev, manualDistance: rounded }));
      setIsCalculatingRoute(false);
    }, 400);
  };

  const handleAddWaypoint = () => {
    setFormData((prev) => ({ ...prev, waypoints: [...prev.waypoints, ''] }));
  };

  const handleUpdateWaypoint = (index: number, val: string) => {
    const updated = [...formData.waypoints];
    updated[index] = val;
    setFormData((prev) => ({ ...prev, waypoints: updated }));
  };

  const handleRemoveWaypoint = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      waypoints: prev.waypoints.filter((_, i) => i !== index),
    }));
  };

  const grossDistance = (routedDistance || formData.manualDistance) * (formData.isRoundTrip ? 2 : 1);
  const finalBillableDistance = Math.max(0, Math.round((grossDistance - formData.commuteDeductionDistance) * 10) / 10);
  const reimbursementAmount = Math.round(finalBillableDistance * applicableRate * 100) / 100;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.destinationAddress) {
      alert('Please enter a destination address.');
      return;
    }
    if (!formData.businessPurpose) {
      alert('A substantiated business purpose is mandatory under IRS Accountable Plan rules.');
      return;
    }

    setIsSaving(true);
    try {
      const selectedCC = costCenters.find((c) => c.id === formData.projectCostCenterId);

      await createTrip({
        organizationId: user?.organizationId || 'org-enterprise-01',
        orgMemberId: user?.id || 'usr-emp-01',
        driverName: user ? `${user.firstName} ${user.lastName}` : 'Alex Morgan',
        vehicleProfileId: formData.vehicleProfileId,
        vehicleName: selectedVehicle ? `${selectedVehicle.make} ${selectedVehicle.model} (${selectedVehicle.licensePlate})` : undefined,
        projectCostCenterId: formData.projectCostCenterId,
        projectCostCenterCode: selectedCC?.code,
        tripDate: formData.tripDate,
        departureAt: `${formData.tripDate}T${formData.departureAt}:00Z`,
        arrivalAt: `${formData.tripDate}T${formData.arrivalAt}:00Z`,
        originAddress: formData.originAddress,
        destinationAddress: formData.destinationAddress,
        waypoints: formData.waypoints.map((w, idx) => ({ address: w, order: idx + 1 })),
        routedDistance: routedDistance,
        manualDistance: formData.manualDistance,
        commuteDeductionDistance: formData.commuteDeductionDistance,
        finalBillableDistance,
        distanceUnit: 'MILES',
        ratePerUnit: applicableRate,
        reimbursementAmount,
        businessPurpose: formData.businessPurpose,
        classification: formData.classification,
        status: 'DRAFT',
        isRoundTrip: formData.isRoundTrip,
        notes: formData.notes,
      });

      navigate('/app/trips');
    } catch (err: any) {
      alert(err.message || 'Failed to create trip record');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link
            to="/app/trips"
            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Log Business Trip</h1>
            <p className="text-xs text-slate-500">
              IRS Section 162 Accountable Plan substantiated travel entry
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Form Inputs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Route Section */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              <span>Route & Waypoints</span>
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Origin Address *
              </label>
              <input
                type="text"
                required
                value={formData.originAddress}
                onChange={(e) => setFormData({ ...formData, originAddress: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                placeholder="500 Enterprise Way, San Jose, CA"
              />
            </div>

            {/* Waypoints */}
            {formData.waypoints.map((wp, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={wp}
                  onChange={(e) => handleUpdateWaypoint(idx, e.target.value)}
                  placeholder={`Stop ${idx + 1} Address`}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveWaypoint(idx)}
                  className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Destination Address *
                </label>
                <button
                  type="button"
                  onClick={handleAddWaypoint}
                  className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Stop</span>
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={formData.destinationAddress}
                  onChange={(e) => setFormData({ ...formData, destinationAddress: e.target.value })}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  placeholder="e.g., Client Office, 100 California St, San Francisco, CA"
                />
                <button
                  type="button"
                  onClick={calculateDistance}
                  disabled={isCalculatingRoute || !formData.destinationAddress}
                  className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition shrink-0"
                >
                  {isCalculatingRoute ? 'Routing...' : 'Calc Route'}
                </button>
              </div>
            </div>

            {/* Round Trip & Distance */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  One-Way Distance (mi)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={formData.manualDistance}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    setFormData({ ...formData, manualDistance: val });
                    setRoutedDistance(val);
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center pt-5">
                <label className="flex items-center text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isRoundTrip}
                    onChange={(e) => setFormData({ ...formData, isRoundTrip: e.target.checked })}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                  />
                  <span className="ml-2">Return / Round Trip (2x distance)</span>
                </label>
              </div>
            </div>

            {/* Commute Deduction */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Commute Deduction Offset</span>
                <span className="text-amber-600 font-bold">{formData.commuteDeductionDistance} mi</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                step="1"
                value={formData.commuteDeductionDistance}
                onChange={(e) => setFormData({ ...formData, commuteDeductionDistance: Number(e.target.value) })}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                IRS rules require non-deductible home-to-workplace commute miles to be deducted if trip starts from home.
              </p>
            </div>
          </div>

          {/* Substantiation & Purpose */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              <span>Business Purpose & Accounting</span>
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Detailed Business Purpose *
              </label>
              <textarea
                required
                rows={2}
                value={formData.businessPurpose}
                onChange={(e) => setFormData({ ...formData, businessPurpose: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                placeholder="e.g., Q3 Architecture Roadmap On-site with CXO Staff"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Must clearly state client, project, or operational business reason.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Project Cost Center
                </label>
                <select
                  value={formData.projectCostCenterId}
                  onChange={(e) => setFormData({ ...formData, projectCostCenterId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                >
                  {costCenters.map((cc) => (
                    <option key={cc.id} value={cc.id}>
                      {cc.code} - {cc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Vehicle Profile
                </label>
                <select
                  value={formData.vehicleProfileId}
                  onChange={(e) => setFormData({ ...formData, vehicleProfileId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.make} {v.model} ({v.fuelType}) {v.isPrimary ? '• Primary' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date *</label>
                <input
                  type="date"
                  required
                  value={formData.tripDate}
                  onChange={(e) => setFormData({ ...formData, tripDate: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Departure Time</label>
                <input
                  type="time"
                  value={formData.departureAt}
                  onChange={(e) => setFormData({ ...formData, departureAt: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Arrival Time</label>
                <input
                  type="time"
                  value={formData.arrivalAt}
                  onChange={(e) => setFormData({ ...formData, arrivalAt: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Real-Time Rate & Policy Calculation Summary */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Calculation & Rate Summary
            </h3>

            <div className="space-y-3 pb-4 border-b border-slate-100 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Gross Routed Distance</span>
                <span className="font-semibold text-slate-900">{grossDistance.toFixed(1)} mi</span>
              </div>
              {formData.commuteDeductionDistance > 0 && (
                <div className="flex justify-between text-amber-700">
                  <span>Commute Offset</span>
                  <span className="font-semibold">-{formData.commuteDeductionDistance.toFixed(1)} mi</span>
                </div>
              )}
              <div className="flex justify-between text-slate-900 font-bold pt-2 border-t border-slate-100">
                <span>Final Billable Distance</span>
                <span className="text-indigo-600 font-bold">{finalBillableDistance.toFixed(1)} mi</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Effective Mileage Rate</span>
                <span className="font-semibold text-slate-900">${applicableRate.toFixed(2)} / mi</span>
              </div>
            </div>

            {/* Total Estimated Reimbursement */}
            <div className="bg-slate-900 text-white p-4 rounded-xl">
              <span className="text-[11px] text-slate-400 block font-medium">
                Substantiated Claim Value
              </span>
              <div className="text-2xl font-bold text-emerald-400 mt-0.5">
                ${reimbursementAmount.toFixed(2)}
              </div>
              <span className="text-[10px] text-slate-400">
                Tax-free reimbursement under IRS guidelines
              </span>
            </div>

            {/* Real-time Policy Audit Flags */}
            {policyWarnings.length > 0 && (
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-700 block">Policy Evaluation</span>
                {policyWarnings.map((w, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] leading-relaxed flex items-start gap-1.5"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition shadow-xs disabled:opacity-50"
            >
              {isSaving ? 'Substantiating & Saving...' : 'Save Business Trip Log'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
