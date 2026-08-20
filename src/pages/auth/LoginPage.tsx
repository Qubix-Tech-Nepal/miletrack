import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Car,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { AppRole } from '../../types/app';
import { Auth3DCanvas, VisualMode } from '../../components/3d/Auth3DCanvas';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();

  const [active3DMode, setActive3DMode] = useState<VisualMode>('fleet_mesh');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const res = await login(email, password, rememberMe);
      if (res.success) {
        navigate('/app/dashboard');
      } else {
        setError(res.error || 'Invalid corporate email or master password.');
      }
    } catch (err: any) {
      setError(err?.message || 'Invalid corporate email or master password. Please verify your credentials.');
    }
  };

  const handleQuickDemoLogin = async (role: AppRole, demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');

    if (role === 'EMPLOYEE') setActive3DMode('fleet_mesh');
    else if (role === 'MANAGER') setActive3DMode('irs_shield');
    else if (role === 'FINANCE') setActive3DMode('settlement');
    else setActive3DMode('irs_shield');

    try {
      const res = await login(demoEmail, 'Password123!', true);
      if (res.success) {
        navigate('/app/dashboard');
      } else {
        navigate('/app/dashboard');
      }
    } catch (err) {
      navigate('/app/dashboard');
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
          <span className="text-xs text-slate-500 hidden sm:inline">Need an account?</span>
          <Link
            to="/auth/signup"
            className="text-xs font-semibold text-slate-900 hover:text-slate-700 px-3.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition shadow-2xs"
          >
            Get started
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

        {/* RIGHT SIDE: Compact, Elegant Sign In Form */}
        <div className="flex-1 h-full bg-white flex flex-col justify-center px-6 sm:px-10 lg:px-12 py-4 overflow-y-auto">
          <div className="w-full max-w-md mx-auto">
            {/* Header */}
            <div className="mb-4">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-[-0.03em] text-slate-900">
                Sign in to your account
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Access live fleet logs, pending manager approvals, and IRS audit reports.
              </p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-3 flex items-center gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            <div className="space-y-3.5">
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Corporate Email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Mail className="h-3.5 w-3.5" />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onFocus={() => setActive3DMode('fleet_mesh')}
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 text-xs text-slate-900 font-medium transition"
                      placeholder="name@company.com"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-semibold text-slate-700">Password</label>
                    <Link
                      to="/auth/forgot-password"
                      className="text-[10px] font-medium text-slate-500 hover:text-slate-900 transition"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Lock className="h-3.5 w-3.5" />
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => setActive3DMode('irs_shield')}
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 text-xs text-slate-900 font-medium transition"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-0.5">
                  <label className="flex items-center text-xs text-slate-500 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900/20"
                    />
                    <span className="ml-2 text-slate-600 text-[11px]">Remember for 30 days</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 text-white font-bold text-xs sm:text-sm hover:bg-slate-800 shadow-xs hover:shadow-md transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? (
                    <span>Authenticating...</span>
                  ) : (
                    <>
                      <span>Sign In to Workspace</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>

              {/* 1-Click Role Sandbox Test Drive */}
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Instant Test Drive Roles
                  </span>
                  <span className="text-[9px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
                    1-Click Login
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('EMPLOYEE', 'driver.staff@enterprise.io')}
                    className="text-left p-2 rounded-lg border border-slate-200/80 bg-slate-50/50 hover:border-slate-400 hover:bg-white transition-all text-xs group cursor-pointer"
                  >
                    <div className="font-semibold text-slate-800 text-[11px] group-hover:text-slate-900">
                      Driver / Staff
                    </div>
                    <div className="text-[9px] text-slate-400">Log trips & reports</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('MANAGER', 'team.manager@enterprise.io')}
                    className="text-left p-2 rounded-lg border border-slate-200/80 bg-slate-50/50 hover:border-slate-400 hover:bg-white transition-all text-xs group cursor-pointer"
                  >
                    <div className="font-semibold text-slate-800 text-[11px] group-hover:text-slate-900">
                      Manager
                    </div>
                    <div className="text-[9px] text-slate-400">Approval queue</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('FINANCE', 'finance.controller@enterprise.io')}
                    className="text-left p-2 rounded-lg border border-slate-200/80 bg-slate-50/50 hover:border-slate-400 hover:bg-white transition-all text-xs group cursor-pointer"
                  >
                    <div className="font-semibold text-slate-800 text-[11px] group-hover:text-slate-900">
                      Controller
                    </div>
                    <div className="text-[9px] text-slate-400">ACH & rates</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('COMPLIANCE_ADMIN', 'compliance.officer@enterprise.io')}
                    className="text-left p-2 rounded-lg border border-slate-200/80 bg-slate-50/50 hover:border-slate-400 hover:bg-white transition-all text-xs group cursor-pointer"
                  >
                    <div className="font-semibold text-slate-800 text-[11px] group-hover:text-slate-900">
                      Auditor
                    </div>
                    <div className="text-[9px] text-slate-400">IRS rules & audit</div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
