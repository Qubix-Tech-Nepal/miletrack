import React, { useState } from 'react';
import { MockTrip, UserRole } from '../types/ui';
import { 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  Navigation, 
  Car, 
  Tag, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ArrowRight,
  Info,
  Layers,
  MapPin
} from 'lucide-react';

interface TripLoggerViewProps {
  trips: MockTrip[];
  currentRole: UserRole;
  onOpenNewTrip: () => void;
}

export const TripLoggerView: React.FC<TripLoggerViewProps> = ({
  trips,
  currentRole,
  onOpenNewTrip,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassification, setSelectedClassification] = useState<string>('ALL');
  const [selectedTrip, setSelectedTrip] = useState<MockTrip | null>(trips[0] || null);

  const filteredTrips = trips.filter((trip) => {
    const matchesSearch = 
      trip.businessPurpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.originAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.destinationAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.costCenterCode.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesClass = selectedClassification === 'ALL' || trip.classification === selectedClassification;
    return matchesSearch && matchesClass;
  });

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Business Travel & Mileage Log</h1>
          <p className="text-xs text-slate-500">
            IRS-compliant point-to-point mileage tracking with automated commute deduction
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenNewTrip}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition shadow-sm cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Log New Trip
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by purpose, address, or cost center..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-xs text-slate-500 font-medium">Type:</span>
          <select
            value={selectedClassification}
            onChange={(e) => setSelectedClassification(e.target.value)}
            className="text-xs font-semibold text-slate-700 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Classifications</option>
            <option value="BUSINESS">Business Only</option>
            <option value="COMMUTE">Commute</option>
            <option value="PERSONAL">Personal</option>
          </select>
        </div>
      </div>

      {/* Main Grid: Trip List & Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Trips Table */}
        <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Date & Purpose</th>
                  <th className="py-3 px-4">Route</th>
                  <th className="py-3 px-4 text-right">Distance</th>
                  <th className="py-3 px-4 text-right">Reimbursement</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredTrips.map((trip) => {
                  const isSelected = selectedTrip?.id === trip.id;
                  return (
                    <tr
                      key={trip.id}
                      onClick={() => setSelectedTrip(trip)}
                      className={`hover:bg-emerald-50/40 cursor-pointer transition ${
                        isSelected ? 'bg-emerald-50/70 font-medium' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                          {trip.businessPurpose}
                          {trip.isRoundTrip && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-normal">
                              Round Trip
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                          <Calendar className="h-3 w-3" />
                          <span>{trip.tripDate}</span>
                          <span>•</span>
                          <span className="text-emerald-700 font-medium">{trip.costCenterCode}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 max-w-[220px]">
                        <div className="flex items-center gap-1.5 text-slate-700 truncate">
                          <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                          <span className="truncate">{trip.originAddress.split(',')[0]}</span>
                          <ArrowRight className="h-3 w-3 text-slate-400 shrink-0" />
                          <span className="truncate">{trip.destinationAddress.split(',')[0]}</span>
                        </div>
                        {trip.commuteDeduction > 0 && (
                          <div className="text-[10px] text-amber-700 font-medium flex items-center gap-1 mt-0.5">
                            <Info className="h-2.5 w-2.5" />
                            IRS Commute: -{trip.commuteDeduction} mi
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="font-bold text-slate-900">{trip.finalBillableDistance.toFixed(1)} mi</div>
                        {trip.commuteDeduction > 0 && (
                          <div className="text-[10px] text-slate-400">Total: {trip.routedDistance} mi</div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="font-bold text-emerald-600">${trip.reimbursementAmount.toFixed(2)}</div>
                        <div className="text-[10px] text-slate-400">@ ${trip.ratePerUnit}/mi</div>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            trip.status === 'APPROVED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : trip.status === 'SUBMITTED'
                              ? 'bg-teal-100 text-teal-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {trip.status === 'APPROVED' && <CheckCircle2 className="h-2.5 w-2.5" />}
                          {trip.status === 'SUBMITTED' && <Clock className="h-2.5 w-2.5" />}
                          {trip.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Detailed Trip Audit Breakdown Drawer */}
        {selectedTrip ? (
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                  Trip Audit Card
                </span>
                <h3 className="text-sm font-bold text-slate-900">{selectedTrip.id}</h3>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {selectedTrip.classification}
              </span>
            </div>

            {/* Route Diagram Box */}
            <div className="p-3.5 rounded-xl bg-slate-900 text-white space-y-3">
              <div className="flex items-start gap-2 text-xs">
                <div className="h-4 w-4 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center font-bold text-[9px] shrink-0 mt-0.5">
                  A
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Origin Departure</div>
                  <div className="text-xs font-medium text-slate-200">{selectedTrip.originAddress}</div>
                </div>
              </div>

              <div className="border-l-2 border-dashed border-slate-700 ml-2 pl-4 py-1 text-[11px] text-emerald-400 font-medium">
                {selectedTrip.finalBillableDistance} Billable Miles ({selectedTrip.isRoundTrip ? 'Round-trip' : 'One-way'})
              </div>

              <div className="flex items-start gap-2 text-xs">
                <div className="h-4 w-4 rounded-full bg-teal-400 text-slate-950 flex items-center justify-center font-bold text-[9px] shrink-0 mt-0.5">
                  B
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Destination Arrival</div>
                  <div className="text-xs font-medium text-slate-200">{selectedTrip.destinationAddress}</div>
                </div>
              </div>
            </div>

            {/* Mileage Math Breakdown */}
            <div className="space-y-2 text-xs">
              <span className="font-semibold text-slate-900">IRS Mileage Calculation:</span>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <div className="flex justify-between text-slate-600">
                  <span>GPS / Odometer Distance:</span>
                  <span className="font-medium text-slate-900">{selectedTrip.routedDistance} mi</span>
                </div>
                {selectedTrip.commuteDeduction > 0 && (
                  <div className="flex justify-between text-amber-700 font-medium">
                    <span>IRS Commute Deduction:</span>
                    <span>- {selectedTrip.commuteDeduction} mi</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-slate-900 pt-1.5 border-t border-slate-200">
                  <span>Final Billable Distance:</span>
                  <span>{selectedTrip.finalBillableDistance} mi</span>
                </div>
                <div className="flex justify-between font-bold text-emerald-600 pt-1">
                  <span>Reimbursement Total:</span>
                  <span>${selectedTrip.reimbursementAmount.toFixed(2)} USD</span>
                </div>
              </div>
            </div>

            {/* Vehicle & Cost Center Assignment */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="flex items-center gap-1 text-slate-500 text-[10px]">
                  <Car className="h-3 w-3" />
                  Vehicle
                </div>
                <div className="font-semibold text-slate-900 mt-0.5 truncate">{selectedTrip.vehicleName}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="flex items-center gap-1 text-slate-500 text-[10px]">
                  <Tag className="h-3 w-3" />
                  Cost Center
                </div>
                <div className="font-semibold text-slate-900 mt-0.5 truncate">{selectedTrip.costCenterCode}</div>
              </div>
            </div>

            {/* Policy Flags Notice */}
            {selectedTrip.flags.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Policy Compliance Notice
                </div>
                <p className="text-[11px] text-amber-700">{selectedTrip.flags[0].message}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-slate-200/80 p-8 shadow-xs text-center flex flex-col items-center justify-center text-slate-400">
            <Navigation className="h-8 w-8 text-slate-300 mb-2" />
            <p className="text-xs">Select a trip from the table to view IRS audit breakdown</p>
          </div>
        )}
      </div>
    </div>
  );
};
