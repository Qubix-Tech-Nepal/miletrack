import React, { useState } from 'react';
import {
  Building2,
  Users,
  Car,
  Layers,
  PlusCircle,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { AppRole, FuelType } from '../../types/app';

export function OrganizationSettingsPage() {
  const { tenant, user } = useAuth();
  const {
    members,
    createMember,
    vehicles,
    createVehicle,
    costCenters,
    createCostCenter,
  } = useData();

  const [activeTab, setActiveTab] = useState<'ORGANIZATION' | 'MEMBERS' | 'VEHICLES' | 'COST_CENTERS'>('ORGANIZATION');

  // Org Settings State
  const [orgForm, setOrgForm] = useState({
    name: tenant?.name || 'Enterprise Corp Global',
    slug: tenant?.slug || 'enterprise-corp',
    defaultDistanceUnit: tenant?.distanceUnit || 'MILES',
    defaultCurrency: tenant?.defaultCurrency || 'USD',
  });

  // Modal States
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [newMember, setNewMember] = useState({
    fullName: '',
    email: '',
    role: 'EMPLOYEE' as AppRole,
    department: 'Sales & Field Engineering',
    team: 'West Region',
  });

  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    make: '',
    model: '',
    year: 2024,
    fuelType: 'GASOLINE' as FuelType,
    licensePlate: '',
    isPrimary: false,
    odometerReading: 12500,
  });

  const [showCostCenterModal, setShowCostCenterModal] = useState(false);
  const [newCostCenter, setNewCostCenter] = useState({
    code: '',
    name: '',
    clientName: '',
    billable: true,
  });

  const handleSaveOrg = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Organization settings updated successfully.');
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    await createMember({
      organizationId: tenant?.id || '',
      userId: `user-${Date.now()}`,
      fullName: newMember.fullName,
      email: newMember.email,
      employeeNumber: `EMP-${Math.floor(1000 + Math.random() * 9000)}`,
      role: newMember.role,
      department: newMember.department,
      team: newMember.team,
      status: 'ACTIVE',
    });
    setShowMemberModal(false);
    setNewMember({ fullName: '', email: '', role: 'EMPLOYEE', department: '', team: '' });
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    await createVehicle({
      organizationId: tenant?.id || '',
      orgMemberId: user?.id || 'usr-emp-01',
      driverName: user ? `${user.firstName} ${user.lastName}` : 'Driver',
      make: newVehicle.make,
      model: newVehicle.model,
      year: newVehicle.year,
      fuelType: newVehicle.fuelType,
      licensePlate: newVehicle.licensePlate,
      isPrimary: newVehicle.isPrimary,
      odometerReading: newVehicle.odometerReading,
      businessMilesYTD: 0,
      personalMilesYTD: 0,
      status: 'ACTIVE',
    });
    setShowVehicleModal(false);
    setNewVehicle({ make: '', model: '', year: 2024, fuelType: 'GASOLINE', licensePlate: '', isPrimary: false, odometerReading: 12000 });
  };

  const handleAddCostCenter = async (e: React.FormEvent) => {
    e.preventDefault();
    await createCostCenter({
      organizationId: tenant?.id || '',
      code: newCostCenter.code,
      name: newCostCenter.name,
      clientName: newCostCenter.clientName,
      billable: newCostCenter.billable,
      isActive: true,
    });
    setShowCostCenterModal(false);
    setNewCostCenter({ code: '', name: '', clientName: '', billable: true });
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Organization & Tenant Administration
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
              Tenant ID: {tenant?.id}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Configure multi-tenant boundary parameters, employee seat roles, fleet vehicle classifications, and GL cost centers.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 text-xs font-semibold pb-1">
        <button
          onClick={() => setActiveTab('ORGANIZATION')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 ${
            activeTab === 'ORGANIZATION'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Tenant Settings</span>
        </button>

        <button
          onClick={() => setActiveTab('MEMBERS')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 ${
            activeTab === 'MEMBERS'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Members & RBAC ({members.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('VEHICLES')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 ${
            activeTab === 'VEHICLES'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Car className="w-4 h-4" />
          <span>Fleet & Vehicles ({vehicles.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('COST_CENTERS')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 ${
            activeTab === 'COST_CENTERS'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Cost Centers ({costCenters.length})</span>
        </button>
      </div>

      {/* Tab 1: Organization Settings */}
      {activeTab === 'ORGANIZATION' && (
        <form onSubmit={handleSaveOrg} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs max-w-2xl space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Tenant Configuration
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Organization Name</label>
              <input
                type="text"
                required
                value={orgForm.name}
                onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tenant Slug</label>
              <input
                type="text"
                required
                value={orgForm.slug}
                onChange={(e) => setOrgForm({ ...orgForm, slug: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Distance Unit</label>
              <select
                value={orgForm.defaultDistanceUnit}
                onChange={(e) => setOrgForm({ ...orgForm, defaultDistanceUnit: e.target.value as any })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              >
                <option value="MILES">Miles (US IRS Standard)</option>
                <option value="KILOMETERS">Kilometers (Metric)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Currency</label>
              <select
                value={orgForm.defaultCurrency}
                onChange={(e) => setOrgForm({ ...orgForm, defaultCurrency: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              >
                <option value="USD">USD ($)</option>
                <option value="CAD">CAD ($)</option>
                <option value="GBP">GBP (£)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
            >
              Save Organization Settings
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Member Management */}
      {activeTab === 'MEMBERS' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active Member Seats
            </h2>
            <button
              onClick={() => setShowMemberModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Invite Member</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="py-3 px-4">Member Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Department & Team</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {m.fullName}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{m.email}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={m.role} type="role" />
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {m.department} {m.team && `• ${m.team}`}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                        {m.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Vehicle Fleet */}
      {activeTab === 'VEHICLES' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Fleet & Personal Vehicle Profiles
            </h2>
            <button
              onClick={() => setShowVehicleModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Vehicle</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="py-3 px-4">Vehicle Description</th>
                  <th className="py-3 px-4">Fuel Type</th>
                  <th className="py-3 px-4">License Plate</th>
                  <th className="py-3 px-4 text-center">Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {v.year} {v.make} {v.model}
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-medium">{v.fuelType}</td>
                    <td className="py-3 px-4 font-mono text-slate-800">{v.licensePlate || 'N/A'}</td>
                    <td className="py-3 px-4 text-center">
                      {v.isPrimary ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          Primary Fleet
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">Secondary</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Cost Centers */}
      {activeTab === 'COST_CENTERS' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              General Ledger Cost Centers
            </h2>
            <button
              onClick={() => setShowCostCenterModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Cost Center</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4 text-center">Billable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {costCenters.map((cc) => (
                  <tr key={cc.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{cc.code}</td>
                    <td className="py-3 px-4 text-slate-700 font-medium">{cc.name}</td>
                    <td className="py-3 px-4 font-mono text-slate-500">{cc.clientName || '—'}</td>
                    <td className="py-3 px-4 text-center">
                      {cc.billable ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                          Yes
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-500">
                          Internal
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Member Invite Modal */}
      {showMemberModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Invite New Enterprise Seat</h3>
            <form onSubmit={handleInviteMember} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newMember.fullName}
                  onChange={(e) => setNewMember({ ...newMember, fullName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  placeholder="Alex Morgan"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Corporate Email *</label>
                <input
                  type="email"
                  required
                  value={newMember.email}
                  onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  placeholder="alex.morgan@enterprisecorp.com"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  value={newMember.department}
                  onChange={(e) => setNewMember({ ...newMember, department: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  placeholder="Field Operations"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assigned Role</label>
                <select
                  value={newMember.role}
                  onChange={(e) => setNewMember({ ...newMember, role: e.target.value as AppRole })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                >
                  <option value="EMPLOYEE">Employee / Driver</option>
                  <option value="MANAGER">Approving Manager</option>
                  <option value="FINANCE">Finance Controller</option>
                  <option value="COMPLIANCE_ADMIN">Compliance Auditor</option>
                  <option value="ORG_ADMIN">Tenant Administrator</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowMemberModal(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vehicle Modal */}
      {showVehicleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Register Vehicle Profile</h3>
            <form onSubmit={handleAddVehicle} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Make *</label>
                  <input
                    type="text"
                    required
                    value={newVehicle.make}
                    onChange={(e) => setNewVehicle({ ...newVehicle, make: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    placeholder="Toyota"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Model *</label>
                  <input
                    type="text"
                    required
                    value={newVehicle.model}
                    onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    placeholder="Prius Prime"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Fuel Type</label>
                  <select
                    value={newVehicle.fuelType}
                    onChange={(e) => setNewVehicle({ ...newVehicle, fuelType: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  >
                    <option value="GASOLINE">Gasoline (Standard)</option>
                    <option value="ELECTRIC">Electric (EV)</option>
                    <option value="HYBRID">Hybrid</option>
                    <option value="DIESEL">Diesel</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">License Plate</label>
                  <input
                    type="text"
                    value={newVehicle.licensePlate}
                    onChange={(e) => setNewVehicle({ ...newVehicle, licensePlate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    placeholder="7ABC123"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowVehicleModal(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl"
                >
                  Register Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cost Center Modal */}
      {showCostCenterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Add Cost Center</h3>
            <form onSubmit={handleAddCostCenter} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Cost Center Code *</label>
                <input
                  type="text"
                  required
                  value={newCostCenter.code}
                  onChange={(e) => setNewCostCenter({ ...newCostCenter, code: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                  placeholder="CC-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Cost Center Name *</label>
                <input
                  type="text"
                  required
                  value={newCostCenter.name}
                  onChange={(e) => setNewCostCenter({ ...newCostCenter, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  placeholder="Operations & Field Infrastructure"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Client Name</label>
                <input
                  type="text"
                  value={newCostCenter.clientName}
                  onChange={(e) => setNewCostCenter({ ...newCostCenter, clientName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                  placeholder="Acme Corp"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCostCenterModal(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl"
                >
                  Save Cost Center
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
