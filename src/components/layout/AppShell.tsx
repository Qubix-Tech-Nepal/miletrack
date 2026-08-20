import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  FileSpreadsheet,
  CheckSquare,
  BadgePercent,
  Car,
  Landmark,
  ShieldCheck,
  History,
  Building2,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  User,
  PlusCircle,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Breadcrumbs } from './Breadcrumbs';
import { NotificationCenter } from './NotificationCenter';
import { StatusBadge } from '../common/StatusBadge';
import { AppRole } from '../../types/app';

export function AppShell() {
  const { user, tenant, tenants, switchTenant, switchRole, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tenantDropdownOpen, setTenantDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);

  const isRole = (roles: AppRole[]) => user && roles.includes(user.role);

  const navigationGroups = [
    {
      group: 'Employee & Travel',
      roles: ['EMPLOYEE', 'MANAGER', 'FINANCE', 'COMPLIANCE_ADMIN', 'ORG_ADMIN'],
      items: [
        { name: 'Dashboard', href: '/app/dashboard', icon: LayoutDashboard },
        { name: 'Trip Logs', href: '/app/trips', icon: MapPin },
        { name: 'Reimbursement Reports', href: '/app/submissions', icon: FileSpreadsheet },
        { name: 'My Fleet Vehicles', href: '/app/fleet', icon: Car },
      ],
    },
    {
      group: 'Management & Approval',
      roles: ['MANAGER', 'ORG_ADMIN'],
      items: [
        { name: 'Approvals Queue', href: '/app/manager', icon: CheckSquare },
      ],
    },
    {
      group: 'Finance & Treasury',
      roles: ['FINANCE', 'ORG_ADMIN'],
      items: [
        { name: 'Finance Review', href: '/app/finance', icon: Landmark },
        { name: 'Disbursement Batches', href: '/app/finance/batches', icon: TrendingUp },
        { name: 'Accounting & Rates', href: '/app/accounting/rates', icon: BadgePercent },
      ],
    },
    {
      group: 'Compliance & Governance',
      roles: ['COMPLIANCE_ADMIN', 'ORG_ADMIN', 'FINANCE'],
      items: [
        { name: 'Policy Rules Engine', href: '/app/policies', icon: ShieldCheck },
        { name: 'IRS 2106 / Tax Logs', href: '/app/compliance/tax', icon: FileSpreadsheet },
        { name: 'Retention & Legal Hold', href: '/app/compliance/retention', icon: Landmark },
        { name: 'Immutable Audit Stream', href: '/app/audit', icon: History },
      ],
    },
    {
      group: 'Organization & Admin',
      roles: ['ORG_ADMIN'],
      items: [
        { name: 'Organization Admin', href: '/app/admin', icon: Building2 },
        { name: 'Members & Roster', href: '/app/admin/members', icon: User },
        { name: 'Departments & Teams', href: '/app/admin/departments', icon: Building2 },
        { name: 'Roles & RBAC Matrix', href: '/app/admin/roles', icon: ShieldCheck },
        { name: 'Tenant Settings', href: '/app/admin/settings', icon: Settings },
      ],
    },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/auth/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      {/* Top Bar / Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shrink-0">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex items-center justify-between h-16">
            {/* Left Brand & Mobile Toggle */}
            <div className="flex items-center space-x-4">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <Link to="/app/dashboard" className="flex items-center space-x-3">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-800 flex items-center justify-center text-white shadow-xs">
                  <Car className="h-5 w-5" />
                </div>
                <div>
                  <span className="font-bold text-base text-slate-900 tracking-tight block leading-tight">
                    MileageCorp
                  </span>
                  <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-400">
                    Enterprise Platform
                  </span>
                </div>
              </Link>

              {/* Organization Switcher Dropdown */}
              <div className="hidden sm:block relative ml-4 pl-4 border-l border-slate-200">
                <button
                  type="button"
                  onClick={() => setTenantDropdownOpen(!tenantDropdownOpen)}
                  className="flex items-center space-x-2 text-xs font-semibold text-slate-700 hover:text-indigo-600 py-1.5 px-2.5 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-white transition"
                >
                  <Building2 className="w-3.5 h-3.5 text-slate-500" />
                  <span className="truncate max-w-[170px]">{tenant?.name || 'Apex Global Inc.'}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {tenantDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-64 rounded-xl bg-white shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Tenant Organization
                    </div>
                    {tenants.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => {
                          switchTenant(t.id);
                          setTenantDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 ${
                          tenant?.id === t.id ? 'bg-indigo-50/60 font-semibold text-indigo-900' : 'text-slate-700'
                        }`}
                      >
                        <span className="truncate">{t.name}</span>
                        {tenant?.id === t.id && (
                          <span className="h-1.5 w-1.5 rounded-full bg-indigo-600"></span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Actions: Quick Trip, Role Switcher for Testing, Notifications, Profile */}
            <div className="flex items-center space-x-3">
              {/* Quick Trip CTA */}
              <Link
                to="/app/trips/new"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition shadow-xs"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Log Trip</span>
              </Link>

              {/* Enterprise Role Preview Switcher (Allows seamless review of all 5 RBAC roles) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setRoleSwitcherOpen(!roleSwitcherOpen)}
                  className="flex items-center space-x-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition"
                  title="Switch Role Matrix"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span className="hidden sm:inline text-slate-500">Role:</span>
                  <StatusBadge status={user?.role || 'EMPLOYEE'} type="role" className="py-0 text-[10px]" />
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {roleSwitcherOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Switch Role Matrix
                    </div>
                    {(['EMPLOYEE', 'MANAGER', 'FINANCE', 'COMPLIANCE_ADMIN', 'ORG_ADMIN'] as AppRole[]).map((r) => (
                      <button
                        key={r}
                        onClick={() => {
                          switchRole(r);
                          setRoleSwitcherOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 ${
                          user?.role === r ? 'bg-indigo-50/70 font-semibold text-indigo-900' : 'text-slate-700'
                        }`}
                      >
                        <span className="capitalize">{r.toLowerCase().replace(/_/g, ' ')}</span>
                        {user?.role === r && <span className="h-1.5 w-1.5 rounded-full bg-indigo-600"></span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Notification Center */}
              <NotificationCenter />

              {/* User Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-2 p-1 rounded-lg hover:bg-slate-100 transition"
                >
                  <img
                    src={
                      user?.avatarUrl ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                    }
                    alt="User"
                    className="h-8 w-8 rounded-lg object-cover ring-1 ring-slate-200"
                  />
                  <div className="hidden xl:block text-left text-xs">
                    <div className="font-semibold text-slate-900 leading-tight truncate max-w-[120px]">
                      {user ? `${user.firstName} ${user.lastName}` : 'Alex Morgan'}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate max-w-[120px]">
                      {user?.employeeNumber || 'EMP-9082'}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden xl:block" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3.5 py-2 border-b border-slate-100">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {user ? `${user.firstName} ${user.lastName}` : 'Alex Morgan'}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                    </div>

                    <Link
                      to="/app/settings/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center space-x-2 px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      <span>User Profile</span>
                    </Link>

                    <Link
                      to="/app/settings/preferences"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center space-x-2 px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50"
                    >
                      <Settings className="w-4 h-4 text-slate-400" />
                      <span>Preferences</span>
                    </Link>

                    <div className="border-t border-slate-100 my-1"></div>

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        handleLogout();
                      }}
                      className="w-full flex items-center space-x-2 px-3.5 py-2 text-xs text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="w-4 h-4 text-rose-500" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main App Layout (Sidebar + Content) */}
      <div className="flex-1 flex w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 gap-6">
        {/* Desktop Sidebar Navigation */}
        <aside className="hidden lg:block w-64 shrink-0">
          <nav className="space-y-6 sticky top-24">
            {navigationGroups.map((group) => {
              const visible = isRole(group.roles as AppRole[]);
              if (!visible) return null;

              return (
                <div key={group.group}>
                  <h3 className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    {group.group}
                  </h3>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const isActive = location.pathname === item.href || (item.href !== '/app/dashboard' && location.pathname.startsWith(item.href));
                      const Icon = item.icon;

                      return (
                        <Link
                          key={item.name}
                          to={item.href}
                          className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition ${
                            isActive
                              ? 'bg-indigo-600 text-white shadow-xs'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                          }`}
                        >
                          <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                          <span>{item.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white p-6 shadow-2xl z-10 overflow-y-auto">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                    <Car className="h-4 w-4" />
                  </div>
                  <span className="font-bold text-sm text-slate-900">MileageCorp</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6">
                {navigationGroups.map((group) => {
                  if (!isRole(group.roles as AppRole[])) return null;

                  return (
                    <div key={group.group}>
                      <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                        {group.group}
                      </h4>
                      <div className="space-y-1">
                        {group.items.map((item) => {
                          const isActive = location.pathname.startsWith(item.href);
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.name}
                              to={item.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl ${
                                isActive
                                  ? 'bg-indigo-600 text-white'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                              <span>{item.name}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 min-w-0">
          <Breadcrumbs />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
