import React, { useState } from 'react';
import { MockVehicle } from '../types/ui';
import { 
  Car, 
  BatteryCharging, 
  Fuel, 
  Plus, 
  CheckCircle2, 
  Sparkles, 
  Gauge, 
  PieChart, 
  Leaf
} from 'lucide-react';

interface FleetVehiclesViewProps {
  vehicles: MockVehicle[];
  onAddVehicle: (newVehicle: MockVehicle) => void;
}

export const FleetVehiclesView: React.FC<FleetVehiclesViewProps> = ({
  vehicles,
  onAddVehicle,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('2025');
  const [licensePlate, setLicensePlate] = useState('');
  const [fuelType, setFuelType] = useState<'ELECTRIC' | 'HYBRID' | 'GASOLINE'>('ELECTRIC');
  const [odometerReading, setOdometerReading] = useState('15000');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!make || !model || !licensePlate) return;

    const newV: MockVehicle = {
      id: `veh-${Date.now()}`,
      make,
      model,
      year: parseInt(year, 10) || 2025,
      licensePlate,
      fuelType,
      isPrimary: vehicles.length === 0,
      odometerReading: parseInt(odometerReading, 10) || 0,
      businessMilesYTD: 0,
      personalMilesYTD: 0,
    };

    onAddVehicle(newV);
    setShowAddForm(false);
    setMake('');
    setModel('');
    setLicensePlate('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Vehicle Profiles & Fleet Registry</h1>
          <p className="text-xs text-slate-500">
            Registered corporate and employee vehicles with odometer tracking and ESG electrification analytics
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Vehicle
        </button>
      </div>

      {/* Add Vehicle Inline Modal / Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="p-5 rounded-2xl bg-white border border-emerald-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Register New Vehicle Profile</h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Make</label>
              <input
                type="text"
                placeholder="e.g. Rivian, Hyundai, Ford"
                value={make}
                onChange={(e) => setMake(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Model</label>
              <input
                type="text"
                placeholder="e.g. R1T, Ioniq 5"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">License Plate</label>
              <input
                type="text"
                placeholder="e.g. 8ABC123"
                value={licensePlate}
                onChange={(e) => setLicensePlate(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Year</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Fuel / Propulsion Type</label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="ELECTRIC">Electric (EV) - Zero Emission</option>
                <option value="HYBRID">Plug-in Hybrid (PHEV)</option>
                <option value="GASOLINE">Internal Combustion (Gasoline)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Current Odometer (mi)</label>
              <input
                type="number"
                value={odometerReading}
                onChange={(e) => setOdometerReading(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer shadow-xs"
            >
              Save Vehicle Profile
            </button>
          </div>
        </form>
      )}

      {/* Vehicles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {vehicles.map((v) => {
          const totalMiles = v.businessMilesYTD + v.personalMilesYTD;
          const businessPercent = totalMiles > 0 ? Math.round((v.businessMilesYTD / totalMiles) * 100) : 0;

          return (
            <div
              key={v.id}
              className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4 hover:border-slate-300 transition"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {v.fuelType === 'ELECTRIC' ? (
                      <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                        <BatteryCharging className="h-4 w-4" />
                      </span>
                    ) : (
                      <span className="p-1.5 rounded-lg bg-slate-100 text-slate-600">
                        <Fuel className="h-4 w-4" />
                      </span>
                    )}
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {v.fuelType}
                    </span>
                  </div>

                  {v.isPrimary && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      Primary Vehicle
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {v.year} {v.make} {v.model}
                  </h3>
                  <div className="text-xs text-slate-500 font-mono mt-0.5">Plate: {v.licensePlate}</div>
                </div>
              </div>

              {/* Stats & Split */}
              <div className="space-y-3 pt-3 border-t border-slate-100 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Gauge className="h-3 w-3" />
                    Odometer:
                  </span>
                  <span className="font-bold text-slate-900">{v.odometerReading.toLocaleString()} mi</span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-500">Business Use Ratio:</span>
                    <span className="font-bold text-emerald-700">{businessPercent}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden flex">
                    <div
                      className="bg-emerald-500 h-full rounded-full"
                      style={{ width: `${businessPercent}%` }}
                    />
                  </div>
                </div>

                <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                  <span>Business: {v.businessMilesYTD} mi</span>
                  <span>Personal: {v.personalMilesYTD} mi</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
