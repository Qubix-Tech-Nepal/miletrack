import React, { useState } from 'react';
import {
  ShieldAlert,
  PlusCircle,
  CheckCircle2,
  DollarSign,
  Calendar,
  Layers,
  Edit,
  AlertTriangle,
  Lock,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { MileageRateConfig } from '../../types/app';

export function PoliciesListPage() {
  const { policies, rates, createRate, activeEffectiveRate } = useData();

  const [showAddRateModal, setShowAddRateModal] = useState(false);
  const [newRate, setNewRate] = useState<Partial<MileageRateConfig>>({
    rateCode: 'IRS_STD_2026',
    ratePerUnit: 0.67,
    effectiveStartDate: new Date().toISOString().split('T')[0],
    rateType: 'STANDARD_JURISDICTION',
    currency: 'USD',
    distanceUnit: 'MILES',
    description: 'Statutory standard rate schedule',
    isActive: true,
  });

  const handleCreateRate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createRate({
      organizationId: '',
      rateCode: newRate.rateCode || `RATE_${Date.now().toString(36).toUpperCase()}`,
      ratePerUnit: Number(newRate.ratePerUnit) || 0.67,
      effectiveStartDate: newRate.effectiveStartDate || new Date().toISOString().split('T')[0],
      effectiveEndDate: newRate.effectiveEndDate,
      rateType: newRate.rateType || 'STANDARD_JURISDICTION',
      currency: newRate.currency || 'USD',
      distanceUnit: newRate.distanceUnit || 'MILES',
      vehicleFuelType: newRate.vehicleFuelType,
      description: newRate.description || '',
      isActive: true,
    });
    setShowAddRateModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Policy & Statutory Rate Configuration
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
              IRS Accountable Plan Rules
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Maintain organizational mileage guardrails, commute deduction protocols, and time-bounded rate tables.
          </p>
        </div>

        <button
          onClick={() => setShowAddRateModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs transition"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Add New Rate Schedule</span>
        </button>
      </div>

      {/* Grid: Rates Table & Active Policies */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Mileage Rates Schedule */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-indigo-600" />
                <h2 className="text-sm font-bold text-slate-900">
                  Statutory & Organizational Mileage Rates
                </h2>
              </div>
              <span className="text-xs font-semibold text-emerald-600">
                Active Benchmark: ${activeEffectiveRate.toFixed(2)}/mi
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Rate Code & Type</th>
                    <th className="py-3 px-4 text-right">Rate / Distance</th>
                    <th className="py-3 px-4">Effective Date Window</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rates.map((rate) => {
                    const isCurrentlyActive =
                      new Date(rate.effectiveStartDate) <= new Date() &&
                      (!rate.effectiveEndDate || new Date(rate.effectiveEndDate) >= new Date());

                    return (
                      <tr key={rate.id} className="hover:bg-slate-50/60 transition">
                        <td className="py-3 px-4 font-bold text-slate-900">
                          {rate.rateCode}
                          <span className="block text-[10px] text-indigo-600 font-medium">
                            {rate.rateType.replace(/_/g, ' ')}
                            {rate.vehicleFuelType && ` • ${rate.vehicleFuelType}`}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-extrabold text-slate-900">
                          ${rate.ratePerUnit.toFixed(2)} / {rate.distanceUnit.toLowerCase().slice(0, 2)}
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-700 whitespace-nowrap">
                          {rate.effectiveStartDate} → {rate.effectiveEndDate || 'Present'}
                        </td>
                        <td className="py-3 px-4 text-slate-500 max-w-xs truncate">{rate.description || '—'}</td>
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          {isCurrentlyActive && rate.isActive ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Active
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-500">
                              Inactive
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Active Policy Rules Matrix */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-indigo-600" />
                <h2 className="text-sm font-bold text-slate-900">
                  Active Mileage Guardrails & Compliance Rules
                </h2>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {policies.map((pol) => (
                <div key={pol.id} className="p-5 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-xs text-slate-900">{pol.name}</span>
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                        {pol.scope} (v{pol.version})
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{pol.description}</p>
                    <div className="text-[11px] text-slate-400 font-mono space-y-0.5">
                      {pol.rules?.map((r) => (
                        <div key={r.id} className="flex items-center gap-1">
                          <span className="text-indigo-600 font-semibold">{r.ruleKey}:</span>
                          <span>{r.errorMessage}</span>
                          {r.numericValue !== undefined && <span className="font-bold">({r.numericValue})</span>}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Enforced Server-Side
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: IRS Accountable Plan Guidelines */}
        <div className="space-y-6">
          <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center space-x-2 text-indigo-300 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>IRS Section 162 Mandate</span>
            </div>
            <h3 className="text-sm font-bold leading-snug">Accountable Plan Substantiation Standards</h3>
            <ul className="text-xs text-slate-300 space-y-2 leading-relaxed list-disc list-inside">
              <li>Must demonstrate a clear, direct business connection.</li>
              <li>Must be substantiated within 60 days of trip completion.</li>
              <li>Commute miles from home to regular work base must be deducted.</li>
              <li>Frozen rates ensure non-taxable compliance at audit time.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Add Rate Schedule Modal */}
      {showAddRateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <h3 className="text-sm font-bold text-slate-900">Add New Mileage Rate Schedule</h3>
            <form onSubmit={handleCreateRate} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Rate Code *</label>
                <input
                  type="text"
                  required
                  value={newRate.rateCode}
                  onChange={(e) => setNewRate({ ...newRate, rateCode: e.target.value })}
                  placeholder="e.g. IRS_STD_2026"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Rate Per Unit ($) *</label>
                <input
                  type="number"
                  step="0.005"
                  required
                  value={newRate.ratePerUnit}
                  onChange={(e) => setNewRate({ ...newRate, ratePerUnit: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Effective From *</label>
                  <input
                    type="date"
                    required
                    value={newRate.effectiveStartDate}
                    onChange={(e) => setNewRate({ ...newRate, effectiveStartDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Effective To</label>
                  <input
                    type="date"
                    value={newRate.effectiveEndDate || ''}
                    onChange={(e) => setNewRate({ ...newRate, effectiveEndDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Rate Type</label>
                <select
                  value={newRate.rateType}
                  onChange={(e) => setNewRate({ ...newRate, rateType: e.target.value as any })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                >
                  <option value="STANDARD_JURISDICTION">IRS Standard Statutory Benchmark</option>
                  <option value="CUSTOM_ORGANIZATION">Custom Organization Standard</option>
                  <option value="VEHICLE_SPECIFIC">Vehicle Specific Tier</option>
                  <option value="TIERED_ANNUAL">Tiered Annual Volume</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Schedule Description</label>
                <input
                  type="text"
                  value={newRate.description || ''}
                  onChange={(e) => setNewRate({ ...newRate, description: e.target.value })}
                  placeholder="e.g., Updated IRS 2026 Mileage rate"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddRateModal(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl"
                >
                  Publish Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
