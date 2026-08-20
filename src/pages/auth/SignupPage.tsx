import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Car,
  Building2,
  Lock,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { Auth3DCanvas, VisualMode } from '../../components/3d/Auth3DCanvas';

export function SignupPage() {
  const navigate = useNavigate();
  const { signup, isLoading } = useAuth();

  const [active3DMode, setActive3DMode] = useState<VisualMode>('irs_shield');

  const [formData, setFormData] = useState({
    organizationName: '',
    organizationSlug: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    industry: 'Technology',
    countryCode: 'USA',
    distanceUnit: 'MILES' as 'MILES' | 'KILOMETERS',
    currency: 'USD',
    termsAccepted: true,
  });

  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const { checked } = e.target as HTMLInputElement;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleOrgNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    setFormData((prev) => ({
      ...prev,
      organizationName: name,
      organizationSlug: slug || prev.organizationSlug,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.termsAccepted) {
      setError('Please accept the IRS Section 162 statutory compliance agreement.');
      return;
    }

    try {
      const res = await signup(formData);
      if (res.success) {
        navigate('/app/dashboard');
      } else {
        setError(res.error || 'Failed to create organization account.');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to create workspace. Please check your information.');
    }
  };

  return (
    <div className="h-screen w-full flex flex-col bg-slate-50 font-sans overflow-hidden">
      {/* FULL-WIDTH TOP NAVBAR */}
      <header className="h-14 bg-white border-b border-slate-200/90 px-6 sm:px-8 flex items-center justify-between shrink-0 z-20">
        <Link to="/" className="inline-flex items-center space-x-2.5 group">
          <div className="h-8 w-8 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-xs group-hover:bg-slate-800 transition">
            <Car className="h-4 w-4" />
          </div>
          <div>
            <span className="font-bold text-sm text-slate-900 tracking-tight leading-none block">
              MileageCorp
            </span>
            <span className="text-[9px] font-semibold text-slate-400 tracking-wider uppercase">
              Enterprise Compliance
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 hidden sm:inline">Already registered?</span>
          <Link
            to="/auth/login"
            className="text-xs font-semibold text-slate-900 hover:text-slate-700 px-3.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition shadow-2xs"
          >
            Sign in
          </Link>
        </div>
      </header>

      {/* 2-COLUMN MAIN CONTENT - FITS ENTIRE SCREEN */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* LEFT SIDE: Interactive Three.js 3D Canvas */}
        <div className="hidden lg:flex lg:w-1/2 h-full relative overflow-hidden bg-slate-50">
          <Auth3DCanvas
            activeMode={active3DMode}
            onModeChange={setActive3DMode}
            className="w-full h-full"
          />
        </div>

        {/* RIGHT SIDE: Compact, Elegant Form (Fits without vertical scroll on desktop) */}
        <div className="flex-1 h-full bg-white flex flex-col justify-center px-6 sm:px-10 lg:px-12 py-3 overflow-y-auto">
          <div className="w-full max-w-lg mx-auto">
            {/* Header */}
            <div className="mb-3.5">
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-[10px] font-semibold mb-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                <span>IRS § 162 Accountable Plan Protection</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-[-0.03em] text-slate-900">
                Create Organization Workspace
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Automated multi-waypoint mileage tracking & compliant audit defenses.
              </p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-3 flex items-center gap-2 p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Section 1: Organization Details */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
                  <Building2 className="w-3.5 h-3.5 text-slate-500" />
                  <span className="text-[11px] font-bold tracking-tight text-slate-700">
                    Organization Profile
                  </span>
                  <span className="text-[10px] text-slate-400 ml-auto">Tenant settings</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Company Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      name="organizationName"
                      value={formData.organizationName}
                      onChange={handleOrgNameChange}
                      onFocus={() => setActive3DMode('irs_shield')}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 text-xs text-slate-900 font-medium transition"
                      placeholder="Acme Global Inc."
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Workspace URL Slug <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex items-center">
                      <span className="text-slate-400 text-xs pl-2.5 pr-1 py-1.5 bg-slate-100/80 border border-r-0 border-slate-200 rounded-l-lg select-none font-mono">
                        app/
                      </span>
                      <input
                        type="text"
                        required
                        name="organizationSlug"
                        value={formData.organizationSlug}
                        onChange={handleChange}
                        onFocus={() => setActive3DMode('fleet_mesh')}
                        className="w-full px-2 py-1.5 rounded-r-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 text-xs text-slate-900 font-medium transition font-mono"
                        placeholder="acme-global"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Distance Standard
                    </label>
                    <select
                      name="distanceUnit"
                      value={formData.distanceUnit}
                      onChange={handleChange}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 text-xs text-slate-900 font-medium transition cursor-pointer"
                    >
                      <option value="MILES">Miles (IRS § 162 Rate: $0.67/mi)</option>
                      <option value="KILOMETERS">Kilometers (Metric / International)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Settlement Currency
                    </label>
                    <select
                      name="currency"
                      value={formData.currency}
                      onChange={handleChange}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 text-xs text-slate-900 font-medium transition cursor-pointer"
                    >
                      <option value="USD">USD ($) - US Dollar</option>
                      <option value="CAD">CAD ($) - Canadian Dollar</option>
                      <option value="GBP">GBP (£) - British Pound</option>
                      <option value="EUR">EUR (€) - Euro</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 2: Administrator Account */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                  <span className="text-[11px] font-bold tracking-tight text-slate-700">
                    Administrator Account
                  </span>
                  <span className="text-[10px] text-slate-400 ml-auto">Primary tenant owner</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      First Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 text-xs text-slate-900 font-medium transition"
                      placeholder="Jordan"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Last Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 text-xs text-slate-900 font-medium transition"
                      placeholder="Taylor"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Corporate Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onFocus={() => setActive3DMode('settlement')}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 text-xs text-slate-900 font-medium transition"
                      placeholder="jordan.taylor@company.com"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Master Password <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 text-xs text-slate-900 font-medium transition"
                      placeholder="Minimum 8 characters"
                    />
                  </div>
                </div>
              </div>

              {/* Compliance Consent */}
              <div>
                <label className="flex items-start gap-2 cursor-pointer text-xs text-slate-600 select-none">
                  <input
                    type="checkbox"
                    name="termsAccepted"
                    checked={formData.termsAccepted}
                    onChange={handleChange}
                    className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900/20"
                  />
                  <span className="leading-tight text-[11px] text-slate-500">
                    I agree to automated Section 162 Accountable Plan policies, 7-year IRS tamper-proof record retention, and statutory commute deduction rules.
                  </span>
                </label>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-slate-900 text-white font-bold text-xs sm:text-sm hover:bg-slate-800 shadow-xs hover:shadow-md transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <span>Creating Workspace...</span>
                ) : (
                  <>
                    <span>Create Workspace & Start Free Trial</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            {/* Trust markers */}
            <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-center gap-4 text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                IRS § 162 Safe Harbor
              </span>
              <span>•</span>
              <span>256-Bit Cryptographic Logs</span>
              <span>•</span>
              <span>No Card Required</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
