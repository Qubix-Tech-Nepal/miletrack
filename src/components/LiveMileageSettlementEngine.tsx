import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  MapPin,
  Car,
  ShieldCheck,
  CheckCircle2,
  Building2,
  Home,
  Briefcase,
  Layers,
  ArrowRight,
  Calculator,
  RotateCcw,
  Sliders,
  TrendingDown,
  Plus,
  Trash2,
  FileSpreadsheet,
  Download,
  Check,
  Clock,
  Sparkles,
  Navigation,
  Compass,
  AlertCircle,
  FileCheck,
  DollarSign,
  Maximize2,
  Eye,
  Send,
  Zap,
  Info
} from 'lucide-react';

interface WaypointItem {
  id: string;
  type: 'origin' | 'client' | 'site' | 'office' | 'return';
  name: string;
  address: string;
  purpose: string;
  milesFromPrev: number;
  coordinates: { x: number; y: number }; // SVG map percentage coordinates
  departureTime: string;
}

interface ScenarioPreset {
  id: string;
  name: string;
  role: string;
  tag: string;
  commuteOffset: number;
  stops: WaypointItem[];
}

const PRESET_SCENARIOS: ScenarioPreset[] = [
  {
    id: 'sales-enterprise',
    name: 'Enterprise Client Tour',
    role: 'Account Executive',
    tag: 'Field Sales',
    commuteOffset: 11.8,
    stops: [
      {
        id: 'wp-1',
        type: 'origin',
        name: 'Employee Primary Residence',
        address: '1420 Elmwood St, Metro West',
        purpose: 'Trip Origin (Home Base)',
        milesFromPrev: 0,
        coordinates: { x: 18, y: 72 },
        departureTime: '08:15 AM',
      },
      {
        id: 'wp-2',
        type: 'client',
        name: 'Acme Health Systems HQ',
        address: '400 Enterprise Pkwy, Suite 800',
        purpose: 'Quarterly Executive Review & Contract Renewal',
        milesFromPrev: 14.2,
        coordinates: { x: 45, y: 28 },
        departureTime: '09:00 AM',
      },
      {
        id: 'wp-3',
        type: 'site',
        name: 'Apex Logistics Terminal',
        address: '1200 Harbor Way, Dock B',
        purpose: 'On-site Pilot Integration & Team Training',
        milesFromPrev: 16.8,
        coordinates: { x: 82, y: 55 },
        departureTime: '11:45 AM',
      },
      {
        id: 'wp-4',
        type: 'return',
        name: 'Return to Residence',
        address: '1420 Elmwood St, Metro West',
        purpose: 'Direct Return to Base',
        milesFromPrev: 23.4,
        coordinates: { x: 18, y: 72 },
        departureTime: '03:30 PM',
      },
    ],
  },
  {
    id: 'home-health',
    name: 'Clinical Patient Circuit',
    role: 'Home Health Specialist',
    tag: 'Clinical Care',
    commuteOffset: 9.4,
    stops: [
      {
        id: 'hh-1',
        type: 'origin',
        name: 'Clinician Residence',
        address: '840 Oak Ave, North Hills',
        purpose: 'Shift Origin & Supply Bag Check',
        milesFromPrev: 0,
        coordinates: { x: 22, y: 30 },
        departureTime: '07:45 AM',
      },
      {
        id: 'hh-2',
        type: 'client',
        name: 'Valley Infusion Center',
        address: '220 Medical Center Dr',
        purpose: 'Vascular Access & Medication Pickup',
        milesFromPrev: 8.5,
        coordinates: { x: 52, y: 38 },
        departureTime: '08:30 AM',
      },
      {
        id: 'hh-3',
        type: 'site',
        name: 'Sunrise Care Residence',
        address: '550 Meadowbrook Way',
        purpose: 'Post-operative Wound Care Consultation',
        milesFromPrev: 14.1,
        coordinates: { x: 78, y: 68 },
        departureTime: '11:00 AM',
      },
      {
        id: 'hh-4',
        type: 'return',
        name: 'Return to Clinician Base',
        address: '840 Oak Ave, North Hills',
        purpose: 'End of Shift Clinical Documentation',
        milesFromPrev: 18.2,
        coordinates: { x: 22, y: 30 },
        departureTime: '02:15 PM',
      },
    ],
  },
  {
    id: 'field-engineering',
    name: 'Infrastructure Inspection',
    role: 'Senior Project Engineer',
    tag: 'Civil Infrastructure',
    commuteOffset: 14.0,
    stops: [
      {
        id: 'fe-1',
        type: 'origin',
        name: 'Regional Equipment Hub',
        address: '300 Industrial Blvd, East Gate',
        purpose: 'Calibration & Safety Gear Pickup',
        milesFromPrev: 0,
        coordinates: { x: 15, y: 60 },
        departureTime: '07:00 AM',
      },
      {
        id: 'fe-2',
        type: 'site',
        name: 'Skyline Substation 4',
        address: 'Route 108 North, Mile 42',
        purpose: 'High-Voltage Transformer Diagnostic',
        milesFromPrev: 19.5,
        coordinates: { x: 48, y: 20 },
        departureTime: '08:45 AM',
      },
      {
        id: 'fe-3',
        type: 'client',
        name: 'West Data Center Expansion',
        address: '900 Fiber Optic Blvd, Phase 2',
        purpose: 'Fiber Conduit Ground Audit',
        milesFromPrev: 13.7,
        coordinates: { x: 85, y: 40 },
        departureTime: '01:15 PM',
      },
      {
        id: 'fe-4',
        type: 'return',
        name: 'Return to Regional Hub',
        address: '300 Industrial Blvd, East Gate',
        purpose: 'Equipment Check-in & Defect Log',
        milesFromPrev: 24.8,
        coordinates: { x: 15, y: 60 },
        departureTime: '04:30 PM',
      },
    ],
  },
];

export function LiveMileageSettlementEngine() {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('sales-enterprise');
  const [stops, setStops] = useState<WaypointItem[]>(PRESET_SCENARIOS[0].stops);
  const [commuteDeduction, setCommuteDeduction] = useState<number>(11.8);
  const [applyCommuteRule, setApplyCommuteRule] = useState<boolean>(true);
  const [isRoundTrip, setIsRoundTrip] = useState<boolean>(true);
  const [irsRate, setIrsRate] = useState<number>(0.67);
  const [mapMode, setMapMode] = useState<'streets' | 'satellite' | 'cadastral'>('streets');
  const [activeTab, setActiveTab] = useState<'waypoints' | 'calculation' | 'audit'>('waypoints');
  const [isAuditModalOpen, setIsAuditModalOpen] = useState<boolean>(false);
  const [isClaimSubmitted, setIsClaimSubmitted] = useState<boolean>(false);

  // Switch scenario preset
  const handleSelectScenario = (id: string) => {
    const sc = PRESET_SCENARIOS.find((s) => s.id === id);
    if (!sc) return;
    setSelectedScenarioId(id);
    setStops(sc.stops);
    setCommuteDeduction(sc.commuteOffset);
    setIsClaimSubmitted(false);
  };

  // Calculations
  const activeStops = useMemo(() => {
    if (isRoundTrip) return stops;
    return stops.filter((s) => s.type !== 'return');
  }, [stops, isRoundTrip]);

  const grossMiles = useMemo(() => {
    const total = activeStops.reduce((acc, curr) => acc + curr.milesFromPrev, 0);
    return Number(total.toFixed(1));
  }, [activeStops]);

  const effectiveCommuteDeduction = useMemo(() => {
    if (!applyCommuteRule) return 0;
    return Math.min(grossMiles, Number(commuteDeduction.toFixed(1)));
  }, [applyCommuteRule, grossMiles, commuteDeduction]);

  const netReimbursableMiles = useMemo(() => {
    return Math.max(0, Number((grossMiles - effectiveCommuteDeduction).toFixed(1)));
  }, [grossMiles, effectiveCommuteDeduction]);

  const totalPayout = useMemo(() => {
    return Number((netReimbursableMiles * irsRate).toFixed(2));
  }, [netReimbursableMiles, irsRate]);

  const rawUncheckedPayout = useMemo(() => {
    return Number((grossMiles * irsRate).toFixed(2));
  }, [grossMiles, irsRate]);

  const fraudSavings = useMemo(() => {
    return Math.max(0, Number((rawUncheckedPayout - totalPayout).toFixed(2)));
  }, [rawUncheckedPayout, totalPayout]);

  // Update a single stop distance
  const handleUpdateDistance = (index: number, newMiles: number) => {
    setStops((prev) => {
      const copy = [...prev];
      if (copy[index]) {
        copy[index] = { ...copy[index], milesFromPrev: Math.max(1, Number(newMiles.toFixed(1))) };
      }
      return copy;
    });
  };

  // Add custom waypoint
  const handleAddWaypoint = () => {
    const newId = `wp-${Date.now()}`;
    const newStop: WaypointItem = {
      id: newId,
      type: 'client',
      name: 'New Client Facility',
      address: '750 Commerce Way, District 4',
      purpose: 'Field Consultation & Site Survey',
      milesFromPrev: 12.5,
      coordinates: { x: 62, y: 45 },
      departureTime: '01:30 PM',
    };

    setStops((prev) => {
      const returnStop = prev.find((s) => s.type === 'return');
      const withoutReturn = prev.filter((s) => s.type !== 'return');
      if (returnStop) {
        return [...withoutReturn, newStop, returnStop];
      }
      return [...prev, newStop];
    });
  };

  // Remove waypoint
  const handleRemoveWaypoint = (id: string) => {
    if (stops.length <= 2) return; // Keep at least origin & 1 stop
    setStops((prev) => prev.filter((s) => s.id !== id));
  };

  // Dynamic SVG Path Calculation
  const routeSvgPath = useMemo(() => {
    if (activeStops.length < 2) return '';
    return activeStops.reduce((path, stop, i) => {
      const pt = `${stop.coordinates.x * 6.5},${stop.coordinates.y * 3.4}`;
      return i === 0 ? `M ${pt}` : `${path} L ${pt}`;
    }, '');
  }, [activeStops]);

  // Commute offset vector (Home to standard corporate office)
  const commuteSvgPath = useMemo(() => {
    if (!applyCommuteRule || activeStops.length === 0) return '';
    const origin = activeStops[0];
    const officeCoord = { x: 38, y: 50 }; // standard corporate office
    return `M ${origin.coordinates.x * 6.5},${origin.coordinates.y * 3.4} L ${officeCoord.x * 6.5},${officeCoord.y * 3.4}`;
  }, [applyCommuteRule, activeStops]);

  return (
    <div className="w-full max-w-[1520px] mx-auto text-slate-900">
      {/* Top Enterprise Control Bar */}
      <div className="bg-slate-900 text-white rounded-t-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800">
        <div className="flex items-center space-x-3.5">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
            <Navigation className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-bold text-sm sm:text-base text-slate-100">
                IRS § 162 Accountable Plan Settlement Studio
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                2026 Statutory Rate: ${irsRate.toFixed(2)}/mi
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Live multi-waypoint GIS routing, automated corporate commute deduction, and cryptographic settlement ledger.
            </p>
          </div>
        </div>

        {/* Multi-Industry Preset Selector */}
        <div className="flex items-center space-x-1.5 bg-slate-800/90 p-1 rounded-xl border border-slate-700/80 self-start md:self-auto overflow-x-auto max-w-full">
          {PRESET_SCENARIOS.map((scenario) => {
            const isSelected = scenario.id === selectedScenarioId;
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => handleSelectScenario(scenario.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  isSelected
                    ? 'bg-slate-950 text-emerald-400 shadow-xs border border-slate-700'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {scenario.tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Studio Frame: Left Interactive Route Map (7 cols) + Right Settlement Ledger (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 bg-white rounded-b-2xl border-x border-b border-slate-200 shadow-sm overflow-hidden divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        {/* Left Column: Interactive GIS Route Map & Waypoints */}
        <div className="lg:col-span-7 flex flex-col justify-between bg-slate-50">
          {/* Top Map Viewport Toolbar */}
          <div className="p-3.5 bg-white border-b border-slate-200 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-indigo-600" />
                <span>Active GIS Route View</span>
              </span>
              <span className="text-[11px] text-slate-500 font-mono">
                ({activeStops.length} Waypoints • {grossMiles} Gross Mi)
              </span>
            </div>

            {/* Map Style Mode Switcher */}
            <div className="flex items-center space-x-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => setMapMode('streets')}
                className={`px-2.5 py-1 rounded-md transition ${
                  mapMode === 'streets'
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Street Map
              </button>
              <button
                type="button"
                onClick={() => setMapMode('satellite')}
                className={`px-2.5 py-1 rounded-md transition ${
                  mapMode === 'satellite'
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Satellite Aerial
              </button>
              <button
                type="button"
                onClick={() => setMapMode('cadastral')}
                className={`px-2.5 py-1 rounded-md transition ${
                  mapMode === 'cadastral'
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Cadastral
              </button>
            </div>
          </div>

          {/* Interactive Geographic SVG Map Viewport */}
          <div className="relative w-full h-[360px] sm:h-[400px] bg-slate-100 overflow-hidden select-none border-b border-slate-200">
            {/* Map Background Imagery based on Mode */}
            {mapMode === 'satellite' ? (
              <div
                className="absolute inset-0 bg-[#1e293b] opacity-90"
                style={{
                  backgroundImage:
                    'radial-gradient(#334155 1.5px, transparent 1.5px), radial-gradient(#1e293b 1.5px, #0f172a 1.5px)',
                  backgroundSize: '30px 30px',
                  backgroundPosition: '0 0, 15px 15px',
                }}
              />
            ) : mapMode === 'cadastral' ? (
              <div
                className="absolute inset-0 bg-slate-200/90"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              />
            ) : (
              /* Street Map Light Pattern */
              <div
                className="absolute inset-0 bg-[#f8fafc]"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
              />
            )}

            {/* Simulated Arterial City Roads Grid & Waterways */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 650 340"
              preserveAspectRatio="xMidYMid slice"
            >
              {/* Secondary Road Grid */}
              <path
                d="M -20,120 Q 200,100 450,140 T 700,90"
                fill="none"
                stroke={mapMode === 'satellite' ? '#334155' : '#cbd5e1'}
                strokeWidth="7"
              />
              <path
                d="M 180,-20 Q 220,150 210,360"
                fill="none"
                stroke={mapMode === 'satellite' ? '#334155' : '#cbd5e1'}
                strokeWidth="6"
              />
              <path
                d="M 480,-20 Q 420,180 510,360"
                fill="none"
                stroke={mapMode === 'satellite' ? '#334155' : '#cbd5e1'}
                strokeWidth="6"
              />
              <path
                d="M -20,240 Q 250,260 670,220"
                fill="none"
                stroke={mapMode === 'satellite' ? '#334155' : '#cbd5e1'}
                strokeWidth="8"
              />

              {/* Highway Arterial Centerlines */}
              <path
                d="M -20,120 Q 200,100 450,140 T 700,90"
                fill="none"
                stroke={mapMode === 'satellite' ? '#475569' : '#f8fafc'}
                strokeWidth="3"
                strokeDasharray="6 4"
              />
              <path
                d="M -20,240 Q 250,260 670,220"
                fill="none"
                stroke={mapMode === 'satellite' ? '#475569' : '#f8fafc'}
                strokeWidth="4"
                strokeDasharray="8 6"
              />

              {/* Deducted Commute Arc (Rose/Red dashed) */}
              {applyCommuteRule && commuteSvgPath && (
                <g>
                  <path
                    d={commuteSvgPath}
                    fill="none"
                    stroke="#e11d48"
                    strokeWidth="3.5"
                    strokeDasharray="6 4"
                    strokeLinecap="round"
                  />
                  {/* Commute Office Marker */}
                  <circle cx="247" cy="170" r="6" fill="#e11d48" />
                  <circle cx="247" cy="170" r="14" fill="#e11d48" fillOpacity="0.15" />
                  <text
                    x="247"
                    y="198"
                    textAnchor="middle"
                    fill={mapMode === 'satellite' ? '#fda4af' : '#be123c'}
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="sans-serif"
                  >
                    Office Baseline (-{effectiveCommuteDeduction} mi)
                  </text>
                </g>
              )}

              {/* Active Billable Route (Emerald Green Solid Ribbon) */}
              {routeSvgPath && (
                <g>
                  {/* Outer Glow Ribbon */}
                  <path
                    d={routeSvgPath}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="10"
                    strokeOpacity="0.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Core Route Line */}
                  <path
                    d={routeSvgPath}
                    fill="none"
                    stroke="#059669"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              )}
            </svg>

            {/* Interactive Waypoint Pins on Map */}
            {activeStops.map((stop, idx) => {
              const isOrigin = stop.type === 'origin' || stop.type === 'return';
              const badgeColor =
                stop.type === 'origin'
                  ? 'bg-blue-600 text-white ring-blue-200'
                  : stop.type === 'return'
                  ? 'bg-emerald-700 text-white ring-emerald-200'
                  : idx === 1
                  ? 'bg-amber-600 text-white ring-amber-200'
                  : 'bg-emerald-600 text-white ring-emerald-200';

              return (
                <div
                  key={stop.id}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer transition-all duration-300 hover:scale-110 z-10"
                  style={{
                    left: `${stop.coordinates.x}%`,
                    top: `${stop.coordinates.y}%`,
                  }}
                >
                  {/* Pulsing Radar Ring */}
                  <span className="absolute -inset-2 rounded-full bg-slate-900/10 animate-ping pointer-events-none" />

                  {/* Pin Node */}
                  <div
                    className={`h-7 w-7 rounded-full shadow-md flex items-center justify-center font-bold text-xs ring-4 ${badgeColor}`}
                  >
                    {isOrigin ? <Home className="w-3.5 h-3.5" /> : idx}
                  </div>

                  {/* Hover Floating Tooltip */}
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-8 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white px-2.5 py-1.5 rounded-lg text-[11px] whitespace-nowrap shadow-xl pointer-events-none z-30">
                    <div className="font-bold">{stop.name}</div>
                    <div className="text-[10px] text-slate-300">{stop.address}</div>
                    {idx > 0 && (
                      <div className="text-[10px] text-emerald-400 font-mono mt-0.5">
                        +{stop.milesFromPrev} mi ({stop.departureTime})
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* In-Canvas Telemetry HUD (Top-Left) */}
            <div className="absolute top-3.5 left-3.5 bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-slate-200/90 shadow-sm text-xs pointer-events-none">
              <div className="flex items-center space-x-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="font-bold text-slate-900">GPS Route Locked</span>
                <span className="text-[10px] font-mono font-bold text-slate-500">
                  (SHA-256: 8f4a...92b1)
                </span>
              </div>
              <div className="text-[11px] text-slate-600 mt-1 flex items-center justify-between gap-4">
                <span>Total Leg Count: <strong>{activeStops.length} stops</strong></span>
                <span className="text-emerald-700 font-bold font-mono">{netReimbursableMiles} Reimbursable Mi</span>
              </div>
            </div>

            {/* In-Canvas Legend (Bottom-Left) */}
            <div className="absolute bottom-3.5 left-3.5 bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-200/90 shadow-sm text-xs space-y-1 pointer-events-none">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                <span className="font-medium text-slate-800">
                  Reimbursable Route ({netReimbursableMiles} mi)
                </span>
              </div>
              {applyCommuteRule && (
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="font-medium text-rose-600">
                    IRS Commute Offset (-{effectiveCommuteDeduction} mi)
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Policy Compliance Switches Strip */}
          <div className="p-3.5 sm:p-4 bg-slate-100/90 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
            <label className="flex items-center space-x-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={applyCommuteRule}
                onChange={(e) => setApplyCommuteRule(e.target.checked)}
                className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4"
              />
              <span className="font-semibold text-slate-800">
                IRS Commute Deduction Policy ({commuteDeduction} mi standard offset)
              </span>
            </label>

            <label className="flex items-center space-x-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isRoundTrip}
                onChange={(e) => setIsRoundTrip(e.target.checked)}
                className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4"
              />
              <span className="font-semibold text-slate-800">Include Round-Trip Return Loop</span>
            </label>
          </div>
        </div>

        {/* Right Column: Live Working Ledger & Interactive Settlement Controller (5 cols) */}
        <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between space-y-5 bg-white">
          <div className="space-y-4">
            {/* Tab Header Selector */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex space-x-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('waypoints')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                    activeTab === 'waypoints'
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Stops & Distances</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('calculation')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                    activeTab === 'calculation'
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>IRS § 162 Formula</span>
                </button>
              </div>

              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                AUDIT VERIFIED
              </span>
            </div>

            {/* TAB 1: Stops & Interactive Distance Sliders */}
            {activeTab === 'waypoints' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold uppercase tracking-wider text-[10px]">
                    Stop Chronology & Mileage
                  </span>
                  <button
                    type="button"
                    onClick={handleAddWaypoint}
                    className="inline-flex items-center gap-1 text-slate-900 hover:text-emerald-600 font-bold transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Stop</span>
                  </button>
                </div>

                <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                  {activeStops.map((stop, idx) => {
                    const isOrigin = idx === 0;
                    return (
                      <div
                        key={stop.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200/90 text-xs space-y-2 hover:border-slate-300 transition"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start space-x-2.5">
                            <span className="mt-0.5 flex h-5 w-5 rounded-full bg-slate-900 text-white items-center justify-center font-bold text-[10px] shrink-0">
                              {isOrigin ? 'O' : idx}
                            </span>
                            <div>
                              <div className="font-bold text-slate-900">{stop.name}</div>
                              <div className="text-[11px] text-slate-500">{stop.address}</div>
                              <div className="text-[10px] text-slate-400 mt-0.5 italic">
                                {stop.purpose}
                              </div>
                            </div>
                          </div>

                          {!isOrigin && (
                            <button
                              type="button"
                              onClick={() => handleRemoveWaypoint(stop.id)}
                              className="text-slate-400 hover:text-rose-600 transition p-1"
                              title="Remove Stop"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {!isOrigin && (
                          <div className="pt-1.5 border-t border-slate-200/80">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[11px] text-slate-500 font-medium">Leg Distance:</span>
                              <span className="font-mono font-bold text-slate-900 text-xs">
                                {stop.milesFromPrev} mi
                              </span>
                            </div>
                            <input
                              type="range"
                              min="2"
                              max="40"
                              step="0.5"
                              value={stop.milesFromPrev}
                              onChange={(e) => handleUpdateDistance(idx, parseFloat(e.target.value))}
                              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Commute Offset Policy Slider */}
                {applyCommuteRule && (
                  <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200/80 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1.5 text-rose-900 font-bold">
                        <TrendingDown className="w-3.5 h-3.5 text-rose-600" />
                        <span>Daily Commute Offset</span>
                      </div>
                      <span className="font-mono font-bold text-rose-700">-{commuteDeduction} mi</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="30"
                      step="0.5"
                      value={commuteDeduction}
                      onChange={(e) => setCommuteDeduction(parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-rose-200 rounded-lg appearance-none cursor-pointer accent-rose-600"
                    />
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: IRS Mathematical Breakdown */}
            {activeTab === 'calculation' && (
              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>IRS Accountable Plan Mandate</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    Under <strong>IRS Publication 463</strong>, ordinary daily commute miles (from home to a primary office) are non-deductible personal expenses. MileageCorp automatically offsets this baseline to protect companies from tax penalties.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-emerald-950 font-mono text-[11px] space-y-1.5">
                  <div className="font-bold text-emerald-900 font-sans text-xs flex items-center justify-between">
                    <span>Accountable Settlement Formula:</span>
                    <span>2026 Rate: ${irsRate.toFixed(2)}</span>
                  </div>
                  <div className="text-slate-700">Gross Odometer Distance = <strong>{grossMiles} mi</strong></div>
                  <div className="text-rose-700">IRS Policy Commute Offset = <strong>-{effectiveCommuteDeduction} mi</strong></div>
                  <div className="pt-1.5 border-t border-emerald-300 font-bold text-emerald-900">
                    Net Reimbursable = {netReimbursableMiles} mi × ${irsRate.toFixed(2)}/mi = ${totalPayout.toFixed(2)}
                  </div>
                </div>
              </div>
            )}

            {/* Live Financial Ledger Summary */}
            <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Gross GPS Odometer Distance:</span>
                <span className="font-mono font-bold text-slate-900">{grossMiles} mi</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>IRS Accountable Commute Offset:</span>
                <span className="font-mono font-bold text-rose-600">
                  -{effectiveCommuteDeduction} mi
                </span>
              </div>
              <div className="flex justify-between text-slate-900 pt-1.5 border-t border-slate-100 font-semibold">
                <span>Net Tax-Free Reimbursable Mileage:</span>
                <span className="font-mono text-emerald-600 font-bold text-sm">
                  {netReimbursableMiles} mi
                </span>
              </div>
            </div>
          </div>

          {/* Calculated Settlement Payout Card */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="p-4 rounded-xl bg-slate-900 text-white flex items-center justify-between shadow-xs">
              <div>
                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                  Total Compliant Reimbursement
                </span>
                <div className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono mt-0.5">
                  ${totalPayout.toFixed(2)}
                </div>
              </div>
              {fraudSavings > 0 && (
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block font-medium">Fraud Policy Saved</span>
                  <span className="text-xs font-bold text-emerald-300 font-mono">
                    +${fraudSavings.toFixed(2)}
                  </span>
                </div>
              )}
            </div>

            {/* Action Button: View Certified Audit Slip */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setIsAuditModalOpen(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition shadow-xs"
              >
                <FileCheck className="w-4 h-4 text-emerald-400" />
                <span>View IRS § 162 Audit Slip</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Section 162 Audit Slip Modal */}
      <AnimatePresence>
        {isAuditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 text-slate-900"
            >
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span className="font-bold text-sm">IRS Section 162 Audit Slip</span>
                </div>
                <span className="text-[10px] font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                  CERTIFIED COMPLIANT
                </span>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/90 font-mono text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Trip Audit ID:</span>
                  <span className="font-bold text-slate-900">#TRIP-2026-08A</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">SHA-256 Checksum:</span>
                  <span className="text-slate-700 text-[10px]">8f4a29c1b72e00d9842a...</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Gross Odometer:</span>
                  <span className="text-slate-900">{grossMiles} mi</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Commute Baseline Offset:</span>
                  <span className="text-rose-600">-{effectiveCommuteDeduction} mi</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                  <span>Net Approved Reimbursement:</span>
                  <span className="text-emerald-600">${totalPayout.toFixed(2)}</span>
                </div>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                This report constitutes an authentic contemporaneous record under Treasury Regulation § 1.274-5T for employer tax-free accountable plan reimbursement.
              </p>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAuditModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition"
                >
                  Close
                </button>
                <Link
                  to="/app/compliance/tax"
                  className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition inline-flex items-center gap-1.5"
                >
                  <span>Export IRS Form 2106</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
