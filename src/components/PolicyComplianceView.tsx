import React, { useState } from 'react';
import { MockPolicyRule, MockTrip } from '../types/ui';
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Sliders, 
  Play, 
  Info, 
  RefreshCw,
  FileCheck2,
  Lock
} from 'lucide-react';

interface PolicyComplianceViewProps {
  policies: MockPolicyRule[];
  trips: MockTrip[];
}

export const PolicyComplianceView: React.FC<PolicyComplianceViewProps> = ({
  policies,
  trips,
}) => {
  const [simulationRunning, setSimulationRunning] = useState(false);
  const [simulationResult, setSimulationResult] = useState<string | null>(null);

  const runSimulation = () => {
    setSimulationRunning(true);
    setSimulationResult(null);
    setTimeout(() => {
      setSimulationRunning(false);
      setSimulationResult(
        `Automated Compliance Engine evaluated 100% of ${trips.length} active trips against IRS Rev. Proc. 2019-46 rules. 0 critical non-conformances detected. 1 allowable weekend supplier trip verified.`
      );
    }, 800);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Policy Rules & Compliance Engine</h1>
          <p className="text-xs text-slate-500">
            IRS statutory rate benchmarks, mandatory commute deductions, and automated anomaly filters
          </p>
        </div>

        <button
          onClick={runSimulation}
          disabled={simulationRunning}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition shadow-sm cursor-pointer disabled:opacity-50"
        >
          {simulationRunning ? (
            <RefreshCw className="h-4 w-4 animate-spin text-emerald-400" />
          ) : (
            <Play className="h-4 w-4 text-emerald-400" />
          )}
          Run Full Compliance Audit
        </button>
      </div>

      {/* Simulation Result Alert */}
      {simulationResult && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-3 animate-fade-in">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-emerald-900">Audit Simulation Complete</div>
            <p>{simulationResult}</p>
          </div>
        </div>
      )}

      {/* Active Rules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {policies.map((rule) => (
          <div
            key={rule.id}
            className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4 hover:border-slate-300 transition"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {rule.category}
                </span>
                <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="h-3 w-3" />
                  {rule.status}
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900">{rule.name}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{rule.description}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] text-slate-400 block">Threshold / Value</span>
                <span className="font-bold text-slate-900">{rule.thresholdValue}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">Enforced Trips</span>
                <span className="font-semibold text-emerald-600">{rule.impactCount} events</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* IRS Regulatory Compliance Card */}
      <div className="rounded-2xl bg-slate-900 text-white p-6 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-400" />
          <h2 className="text-sm font-bold text-white">IRS Statutory Benchmark Compliance Guarantees</h2>
        </div>
        <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
          MileageFlow strictly enforces the Internal Revenue Code (IRC § 274) accountable plan standards. 
          Every logged entry maintains contemporaneous digital timestamps, exact start and end GPS street coordinates, 
          mandatory documented business purposes, and automatic exclusion of non-deductible personal commuting mileage.
        </p>
        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-teal-400" />
            <span>Immutable SHA-256 Hashes</span>
          </div>
          <div className="flex items-center gap-1.5">
            <FileCheck2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>Rev. Proc. 2019-46 Certified</span>
          </div>
        </div>
      </div>
    </div>
  );
};
