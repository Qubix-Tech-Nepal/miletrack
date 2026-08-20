import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const ROUTE_LABELS: Record<string, string> = {
  app: 'Home',
  dashboard: 'Dashboard',
  trips: 'Trip Logs',
  new: 'Create',
  edit: 'Edit',
  submissions: 'Reimbursement Reports',
  manager: 'Manager Workspace',
  approvals: 'Approvals Queue',
  finance: 'Finance & Treasury',
  batches: 'Disbursement Batches',
  policies: 'Policy Engine',
  fleet: 'Fleet Vehicles',
  accounting: 'Accounting & Rates',
  rates: 'Mileage Rates',
  'cost-centers': 'Cost Centers',
  jurisdictions: 'Tax Jurisdictions',
  compliance: 'Tax & Compliance',
  tax: 'IRS Form 2106 / Logbooks',
  retention: 'Retention & Legal Holds',
  audit: 'Immutable Audit Log',
  admin: 'Administration',
  users: 'Directory',
  members: 'Organization Members',
  departments: 'Departments & Teams',
  roles: 'Roles & Permissions',
  settings: 'Settings',
  profile: 'Profile',
  security: 'Security & Auth',
  preferences: 'Preferences',
};

export function Breadcrumbs() {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  if (pathnames.length <= 1) return null;

  return (
    <nav className="flex items-center space-x-2 text-xs font-medium text-slate-500 mb-4" aria-label="Breadcrumb">
      <Link to="/app/dashboard" className="flex items-center text-slate-400 hover:text-slate-700 transition">
        <Home className="w-3.5 h-3.5 mr-1" />
        <span>Enterprise</span>
      </Link>

      {pathnames.map((segment, index) => {
        const isLast = index === pathnames.length - 1;
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
        const label = ROUTE_LABELS[segment] || (segment.length > 12 ? `${segment.slice(0, 8)}...` : segment);

        return (
          <React.Fragment key={routeTo}>
            <ChevronRight className="w-3 h-3 text-slate-300 shrink-0" />
            {isLast ? (
              <span className="text-slate-900 font-semibold truncate max-w-[200px]">{label}</span>
            ) : (
              <Link to={routeTo} className="text-slate-500 hover:text-slate-900 transition">
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
