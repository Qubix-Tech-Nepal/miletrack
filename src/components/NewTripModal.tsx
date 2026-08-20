import React, { useState } from 'react';
import { MockTrip, MockVehicle } from '../types/ui';
import { 
  X, 
  MapPin, 
  Car, 
  Calendar, 
  Tag, 
  Compass, 
  Info, 
  AlertTriangle,
  RotateCcw
} from 'lucide-react';

interface NewTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicles: MockVehicle[];
  onSaveTrip: (trip: MockTrip) => void;
}

export const NewTripModal: React.FC<NewTripModalProps> = ({
  isOpen,
  onClose,
  vehicles,
  onSaveTrip,
}) => {
  if (!isOpen) return null;

  const [tripDate, setTripDate] = useState('2026-08-20');
  const [originAddress, setOriginAddress] = useState('HQ Campus, 500 Enterprise Way, San Jose, CA');
  const [destinationAddress, setDestinationAddress] = useState('');
  const [distance, setDistance] = useState<string>('24.5');
  const [commuteDeduction, setCommuteDeduction] = useState<string>('0');
  const [isRoundTrip, setIsRoundTrip] = useState<boolean>(false);
  const [businessPurpose, setBusinessPurpose] = useState('');
  const [vehicleId, setVehicleId] = useState(vehicles[0]?.id || '');
  const [costCenter, setCostCenter] = useState('ENG-INFRA-402');
  const [classification, setClassification] = useState<'BUSINESS' | 'COMMUTE' | 'PERSONAL'>('BUSINESS');

  const standardRate = 0.67;
  const numDist = parseFloat(distance) || 0;
  const numCommute = parseFloat(commuteDeduction) || 0;
  const rawTotal = isRoundTrip ? numDist * 2 : numDist;
  const finalMiles = Math.max(0, rawTotal - numCommute);
  const reimbursementTotal = finalMiles * standardRate;

  // Auto detect residence commute deduction
  const handleOriginChange = (val: string) => {
    setOriginAddress(val);
    if (val.toLowerCase().includes('residence') || val.toLowerCase().includes('home')) {
      setCommuteDeduction('12.0');
    } else {
      setCommuteDeduction('0');
    }
  };

  const handleDestinationPreset = (dest: string, dist: string) => {
    setDestinationAddress(dest);
    setDistance(dist);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessPurpose || !destinationAddress) return;

    const selectedVeh = vehicles.find((v) => v.id === vehicleId) || vehicles[0];

    const flags: Array<{ code: string; severity: 'INFO' | 'WARNING' | 'VIOLATION'; message: string }> = [];
    if (numCommute > 0) {
      flags.push({
        code: 'COMMUTE_DEDUCTED',
        severity: 'INFO',
        message: `IRS Commute distance (${numCommute} mi) deducted from home origin.`,
      });
    }

    const newTrip: MockTrip = {
      id: `trip-${Date.now()}`,
      tripDate,
      originAddress,
      destinationAddress,
      routedDistance: rawTotal,
      commuteDeduction: numCommute,
      finalBillableDistance: finalMiles,
      distanceUnit: 'MILES',
      businessPurpose,
      classification,
      status: 'DRAFT',
      isRoundTrip,
      vehicleName: `${selectedVeh?.make} ${selectedVeh?.model} (${selectedVeh?.licensePlate})`,
      licensePlate: selectedVeh?.licensePlate || '',
      costCenterCode: costCenter,
      costCenterName: costCenter === 'ENG-INFRA-402' ? 'Cloud Infrastructure' : 'Enterprise Accounts',
      ratePerUnit: standardRate,
      reimbursementAmount: reimbursementTotal,
      flags,
      createdAt: new Date().toISOString(),
    };

    onSaveTrip(newTrip);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl max-w-xl w-full p-6 space-y-5 animate-scale-up">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Record Mileage Trip</h2>
              <p className="text-xs text-slate-500">IRS-compliant accountable travel record</p>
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
          {/* Quick Presets */}
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block mb-1.5">Common Destinations:</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleDestinationPreset('TechCore Data Center, 1200 Innovation Blvd, Santa Clara, CA', '14.8')}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition cursor-pointer"
              >
                Data Center (14.8 mi)
              </button>
              <button
                type="button"
                onClick={() => handleDestinationPreset('San Francisco International Airport (SFO), Terminal 2', '38.6')}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition cursor-pointer"
              >
                SFO Airport (38.6 mi)
              </button>
              <button
                type="button"
                onClick={() => handleDestinationPreset('Acme Financial Client HQ, 100 California St, San Francisco, CA', '54.2')}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition cursor-pointer"
              >
                SF Client HQ (54.2 mi)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Date of Travel</label>
              <input
                type="date"
                value={tripDate}
                onChange={(e) => setTripDate(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Vehicle</label>
              <select
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none cursor-pointer"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.make} {v.model} ({v.licensePlate})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Origin Address</label>
            <input
              type="text"
              value={originAddress}
              onChange={(e) => handleOriginChange(e.target.value)}
              placeholder="Starting street address..."
              required
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Destination Address</label>
            <input
              type="text"
              value={destinationAddress}
              onChange={(e) => setDestinationAddress(e.target.value)}
              placeholder="Arrival destination address..."
              required
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">One-Way Distance (mi)</label>
              <input
                type="number"
                step="0.1"
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Commute Deduction (mi)</label>
              <input
                type="number"
                step="0.1"
                value={commuteDeduction}
                onChange={(e) => setCommuteDeduction(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Cost Center</label>
              <select
                value={costCenter}
                onChange={(e) => setCostCenter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="ENG-INFRA-402">ENG-INFRA-402 (DevOps)</option>
                <option value="SALES-ENT-101">SALES-ENT-101 (Key Accounts)</option>
                <option value="OPS-SUPPLY-205">OPS-SUPPLY-205 (Logistics)</option>
              </select>
            </div>
          </div>

          {/* Round trip checkbox */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="roundTrip"
              checked={isRoundTrip}
              onChange={(e) => setIsRoundTrip(e.target.checked)}
              className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
            />
            <label htmlFor="roundTrip" className="text-xs font-semibold text-slate-700 cursor-pointer">
              Round Trip (Double calculated distance)
            </label>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Business Purpose & Accountable Context</label>
            <input
              type="text"
              value={businessPurpose}
              onChange={(e) => setBusinessPurpose(e.target.value)}
              placeholder="e.g. On-site Client Technical Architecture Review"
              required
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Live Calculation Preview Box */}
          <div className="p-3.5 rounded-2xl bg-slate-900 text-white flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-slate-400">IRS Billable Total</span>
              <div className="text-base font-bold text-emerald-400">
                {finalMiles.toFixed(1)} miles = ${reimbursementTotal.toFixed(2)} USD
              </div>
            </div>
            <span className="text-[11px] text-slate-300">Rate: $0.670/mi</span>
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
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition shadow-sm cursor-pointer"
            >
              Save Trip
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
