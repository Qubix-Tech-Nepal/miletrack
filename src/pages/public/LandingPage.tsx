import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Car,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  Landmark,
  FileSpreadsheet,
  Lock,
  ArrowRight,
  Calculator,
  Building2,
  Sparkles,
  MapPin,
  Check,
  FileText,
  Clock,
  Layers,
  ArrowUpRight,
  Play,
  UserCheck,
  Fuel,
  RefreshCw,
  Zap,
  Compass,
  Cpu,
  ChevronDown,
  HelpCircle,
  Stethoscope,
  Briefcase,
  HardHat,
  Truck,
  FileCheck,
  DollarSign,
  TrendingDown,
  CheckCircle,
  ChevronRight,
  ShieldAlert,
  Download,
} from 'lucide-react';
import { Background3DScene } from '../../components/3d/Background3DScene';

export function LandingPage() {
  // Scroll detection for sticky header bottom border
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 15) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Interactive ROI & Tax Calculator State
  const [monthlyDrivers, setMonthlyDrivers] = useState(65);
  const [avgMilesPerDriver, setAvgMilesPerDriver] = useState(680);
  const irsRate = 0.67;

  // ROI Calculator computed metrics
  const totalMonthlyMiles = monthlyDrivers * avgMilesPerDriver;
  const estimatedReimbursement = totalMonthlyMiles * irsRate;
  const automatedSavings = totalMonthlyMiles * 0.184 * irsRate;
  const hoursSavedPerMonth = monthlyDrivers * 4.2;

  // Active Industry Tab for Solutions Section
  const [activeIndustryTab, setActiveIndustryTab] = useState<'health' | 'sales' | 'construction' | 'logistics'>('health');

  // Pricing Billing Cycle Toggle
  const [isAnnualBilling, setIsAnnualBilling] = useState(true);

  // FAQ Open Accordion State
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  // Framer Motion Staggered Variants
  const heroContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.05,
      },
    },
  };

  const heroItemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
    },
  };

  const FAQS = [
    {
      q: 'Why is standard daily commute deduction mandatory under IRS Section 162?',
      a: 'Under IRS Publication 463 and Treasury Regulation § 1.274-5T, travel between an employee’s home and their primary office or normal reporting site is classified as a personal expense. If a company reimburses an employee for their normal home-to-office commute without deducting it, those reimbursement funds are legally considered taxable wages, exposing the organization to IRS payroll tax audits and penalties. MileageCorp automatically deducts this baseline.',
    },
    {
      q: 'How does MileageCorp prevent mobile GPS battery drain for field employees?',
      a: 'Our lightweight mobile telemetry engine uses intelligent sensor fusion (accelerometer, geofencing, and opportunistic cell-tower triangulation) to keep the GPS in ultra-low power standby until high-velocity vehicular movement is detected, consuming less than 2.8% battery over an entire 8-hour field shift.',
    },
    {
      q: 'Can managers perform line-item adjustments and dispute specific stops?',
      a: 'Yes. In the multi-tier approval queue, department managers and finance controllers can inspect individual stop breadcrumbs, request documentation, apply manual policy overrides, or dispute individual legs with timestamped audit notes before approving the report.',
    },
    {
      q: 'How are reimbursements paid out to employees?',
      a: 'MileageCorp generates NACHA-compliant standard 94-character ACH direct deposit batch files formatted for major banks (Chase, Bank of America, Wells Fargo, SVB) and exports cleanly into payroll systems like ADP, Workday, Gusto, and NetSuite.',
    },
    {
      q: 'What tax documents can our finance team export at year-end?',
      a: 'Finance admins can download certified IRS Form 2106 workpapers, complete CSV/JSON raw audit ledgers with SHA-256 cryptographic proof hashes, and company-wide cost center summary reports with 7-year statutory retention.',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-slate-900 selection:text-white flex flex-col font-sans">
      {/* Top Enterprise Header */}
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className={`sticky top-0 z-50 transition-all duration-200 shrink-0 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="h-9 w-9 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-xs group-hover:bg-slate-800 transition">
                <Car className="h-5 w-5" />
              </div>
              <div>
                <span className="font-bold text-base sm:text-lg text-slate-900 tracking-tight block leading-tight">
                  MileageCorp
                </span>
                <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-500">
                  Enterprise Mileage & Tax Compliance
                </span>
              </div>
            </Link>
          </div>

          <nav className="hidden lg:flex items-center space-x-7 text-xs font-semibold text-slate-600">
            <a href="#solutions" className="hover:text-slate-900 transition">Industry Solutions</a>
            <a href="#compliance" className="hover:text-slate-900 transition">IRS § 162 Policy</a>
            <a href="#calculator" className="hover:text-slate-900 transition">ROI Calculator</a>
            <a href="#pricing" className="hover:text-slate-900 transition">Pricing</a>
            <a href="#faq" className="hover:text-slate-900 transition">FAQ</a>
          </nav>

          <div className="flex items-center space-x-2 sm:space-x-3">
            <Link
              to="/auth/login"
              className="text-xs font-semibold px-3.5 py-2 text-slate-600 hover:text-slate-900 rounded-xl transition-all hover:bg-slate-100/80 active:scale-[0.98]"
            >
              Sign In
            </Link>
            <Link
              to="/auth/signup"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 shadow-xs hover:shadow-md transition-all active:scale-[0.98]"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </motion.header>

      {/* Main Page Scroll Flow */}
      <main className="flex-1">
        {/* 1. HERO SECTION: Clean Architectural Canvas with 3D Spatial Mesh in Background */}
        <section className="relative overflow-hidden min-h-[calc(100vh-4rem)] lg:min-h-[calc(100dvh-4rem)] flex flex-col justify-between py-10 sm:py-14 border-b border-slate-200/80 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/40">
          {/* Ambient 3D Three.js Spatial Scene with Falling Stars & Dust */}
          <Background3DScene className="opacity-90" />

          {/* Crisp background gradient mask */}
          <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-white/20 to-white/60 pointer-events-none z-1" />

          {/* Centered Hero Content */}
          <div className="relative z-10 w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex-1 flex flex-col justify-center my-auto py-6">
            <motion.div
              variants={heroContainerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-5 sm:space-y-6 max-w-4xl mx-auto"
            >
              {/* Compliance Trust Pill */}
              <motion.div variants={heroItemVariants} className="inline-flex items-center justify-center">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 border border-slate-200/80 text-slate-700 text-xs font-medium backdrop-blur-md shadow-2xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>IRS 2026 Statutory Rate ($0.67/mi)</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-500">§ 162 Accountable Plan</span>
                </div>
              </motion.div>

              {/* Main Headline */}
              <motion.h1
                variants={heroItemVariants}
                className="text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-extrabold tracking-[-0.03em] text-slate-900 leading-[1.14] max-w-3xl mx-auto"
              >
                The Modern Standard for Enterprise Mileage & Tax Compliance
              </motion.h1>

              {/* Subtitle */}
              <motion.p
                variants={heroItemVariants}
                className="text-sm sm:text-base md:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto font-normal"
              >
                Automate multi-waypoint GPS verification, IRS commute deductions, manager approvals, and direct ACH disbursements without spreadsheet errors.
              </motion.p>

              {/* Action Buttons */}
              <motion.div
                variants={heroItemVariants}
                className="flex flex-wrap items-center justify-center gap-3 pt-2"
              >
                <Link
                  to="/auth/signup"
                  className="inline-flex items-center gap-2 px-6 py-3 text-xs sm:text-sm font-semibold rounded-xl bg-slate-900 text-white hover:bg-slate-800 shadow-xs hover:shadow-md transition-all duration-150"
                >
                  <span>Launch Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <a
                  href="#solutions"
                  className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 bg-white/90 backdrop-blur-sm text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-150 shadow-2xs"
                >
                  <Building2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Explore Solutions</span>
                </a>
              </motion.div>
            </motion.div>
          </div>

          {/* Bottom Edge Benchmark Metrics */}
          <div className="relative z-10 w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 mt-8 pt-6 border-t border-slate-200/80 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white/95 backdrop-blur-sm p-4 rounded-xl border border-slate-200/90 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                2026 Statutory Rate
              </span>
              <div className="text-xl font-bold text-slate-900 font-mono">$0.67 / mi</div>
              <p className="text-[11px] text-slate-500 mt-0.5">IRS Standard Business Rate</p>
            </div>

            <div className="bg-white/95 backdrop-blur-sm p-4 rounded-xl border border-slate-200/90 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Commute Recovery
              </span>
              <div className="text-xl font-bold text-emerald-600 font-mono">~18.4%</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Average policy leak prevented</p>
            </div>

            <div className="bg-white/95 backdrop-blur-sm p-4 rounded-xl border border-slate-200/90 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Audit Trail Integrity
              </span>
              <div className="text-xl font-bold text-slate-900 font-mono">SHA-256</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Cryptographic waypoint logs</p>
            </div>

            <div className="bg-white/95 backdrop-blur-sm p-4 rounded-xl border border-slate-200/90 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Treasury Settlement
              </span>
              <div className="text-xl font-bold text-slate-900 font-mono">NACHA ACH</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Direct bank disbursement batch</p>
            </div>
          </div>
        </section>

        {/* 2. MULTI-INDUSTRY ENTERPRISE WORKFLOWS */}
        <section id="solutions" className="min-h-screen flex flex-col justify-center py-16 sm:py-20 lg:py-28 bg-white border-b border-slate-200/80 scroll-mt-16">
          <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 my-auto">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Tailored Fleet Architecture
              </h2>
              <h3 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900">
                Engineered for High-Velocity Mobile Workforces
              </h3>
              <p className="text-xs sm:text-sm md:text-base text-slate-600 mt-2">
                Pre-configured compliance rules and reporting workflows optimized for your industry requirements.
              </p>
            </div>

            {/* Industry Tabs */}
            <div className="flex justify-center mb-8">
              <div className="inline-flex flex-wrap justify-center p-1.5 rounded-2xl bg-slate-100 border border-slate-200 gap-1 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setActiveIndustryTab('health')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                    activeIndustryTab === 'health'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <Stethoscope className="w-4 h-4" />
                  <span>Home Health & Hospice</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndustryTab('sales')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                    activeIndustryTab === 'sales'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Field Sales & Account Execs</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndustryTab('construction')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                    activeIndustryTab === 'construction'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <HardHat className="w-4 h-4" />
                  <span>Construction & Utilities</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndustryTab('logistics')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                    activeIndustryTab === 'logistics'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <Truck className="w-4 h-4" />
                  <span>Field Technicians & Logistics</span>
                </button>
              </div>
            </div>

            {/* Industry Solution Card */}
            <div className="bg-slate-50 rounded-3xl border border-slate-200/90 p-6 sm:p-10 lg:p-14 shadow-xs max-w-6xl mx-auto">
              {activeIndustryTab === 'health' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-6 space-y-4">
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold font-mono">
                      HEALTHCARE & CLINICAL CARE
                    </span>
                    <h4 className="text-xl sm:text-2xl font-bold text-slate-900">
                      Multi-Patient Circuit Logging & Shift Commute Subtraction
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Visiting clinicians navigate complex multi-stop patient visits each day. MileageCorp records each visit timestamp, verifies geofenced patient addresses without storing PHI, and applies clean commute deductions between clinicians’ homes and the first medical station.
                    </p>
                    <ul className="space-y-2.5 text-xs text-slate-700 font-medium">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>HIPAA-safe waypoint redaction on employee expense summaries</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Instant reimbursement verification for clinical nursing staff</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Direct payroll sync with ADP, Kronos, and Workday Healthcare</span>
                      </li>
                    </ul>
                  </div>
                  <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 font-mono text-xs space-y-3 shadow-xs">
                    <div className="flex justify-between border-b border-slate-100 pb-2 text-slate-500">
                      <span>CLINICAL SHIFT #CS-8924</span>
                      <span className="text-emerald-600 font-bold">APPROVED</span>
                    </div>
                    <div className="space-y-2 text-[11px]">
                      <div className="flex justify-between">
                        <span>1. Nurse Base $\to$ Central Pharmacy:</span>
                        <span className="font-bold">8.4 mi</span>
                      </div>
                      <div className="flex justify-between">
                        <span>2. Central Pharmacy $\to$ Patient 1 (Valley View):</span>
                        <span className="font-bold">12.1 mi</span>
                      </div>
                      <div className="flex justify-between">
                        <span>3. Patient 1 $\to$ Patient 2 (Oakwood):</span>
                        <span className="font-bold">9.7 mi</span>
                      </div>
                      <div className="flex justify-between text-rose-600">
                        <span>Base Commute Policy Offset:</span>
                        <span className="font-bold">-9.4 mi</span>
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex justify-between font-bold text-slate-900">
                        <span>Net Reimbursable Mileage:</span>
                        <span className="text-emerald-600">20.8 mi ($13.94)</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeIndustryTab === 'sales' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-6 space-y-4">
                    <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold font-mono">
                      ENTERPRISE SALES & CONSULTING
                    </span>
                    <h4 className="text-xl sm:text-2xl font-bold text-slate-900">
                      CRM Account Mapping & Automated Expense Reports
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Sync client appointments directly from Google Calendar or Salesforce. Travel miles are tagged with specific customer account IDs and cost centers, enabling exact sales travel attribution and tax compliance.
                    </p>
                    <ul className="space-y-2.5 text-xs text-slate-700 font-medium">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Salesforce & HubSpot account auto-tagging on trip logs</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Executive approval thresholds with single-click batch sign-offs</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Zero manual receipt entry for road-warrior sales reps</span>
                      </li>
                    </ul>
                  </div>
                  <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 font-mono text-xs space-y-3 shadow-xs">
                    <div className="flex justify-between border-b border-slate-100 pb-2 text-slate-500">
                      <span>SALES TRIP #ST-4412</span>
                      <span className="text-blue-600 font-bold">SALESFORCE SYNCED</span>
                    </div>
                    <div className="space-y-2 text-[11px]">
                      <div className="flex justify-between">
                        <span>Account: Acme Health Systems HQ:</span>
                        <span className="font-bold">14.2 mi</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Account: Apex Logistics Terminal:</span>
                        <span className="font-bold">16.8 mi</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Return Leg to Base Residence:</span>
                        <span className="font-bold">23.4 mi</span>
                      </div>
                      <div className="flex justify-between text-rose-600">
                        <span>Corporate Commute Offset:</span>
                        <span className="font-bold">-11.8 mi</span>
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex justify-between font-bold text-slate-900">
                        <span>Net Reimbursable Claim:</span>
                        <span className="text-emerald-600">42.6 mi ($28.54)</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeIndustryTab === 'construction' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-6 space-y-4">
                    <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold font-mono">
                      CONSTRUCTION & INFRASTRUCTURE
                    </span>
                    <h4 className="text-xl sm:text-2xl font-bold text-slate-900">
                      Jobsite Cost-Coding & Heavy Fleet Mileage
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Track mileage across active job sites, laydown yards, and subcontractor hubs. Allocate vehicle travel costs precisely to specific construction projects and billing phases.
                    </p>
                    <ul className="space-y-2.5 text-xs text-slate-700 font-medium">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Jobsite geofencing with automatic start/stop triggers</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Equipment hauling and trailer surcharge rate support</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Procore & Autodesk Construction Cloud CSV exports</span>
                      </li>
                    </ul>
                  </div>
                  <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 font-mono text-xs space-y-3 shadow-xs">
                    <div className="flex justify-between border-b border-slate-100 pb-2 text-slate-500">
                      <span>PROJECT: #PRJ-GATEWAY-PHASE3</span>
                      <span className="text-amber-600 font-bold">PROJECT AUDITED</span>
                    </div>
                    <div className="space-y-2 text-[11px]">
                      <div className="flex justify-between">
                        <span>Site A: West Data Center Expansion:</span>
                        <span className="font-bold">19.5 mi</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Site B: Skyline Substation 4:</span>
                        <span className="font-bold">13.7 mi</span>
                      </div>
                      <div className="flex justify-between text-rose-600">
                        <span>Yard Commute Baseline Deduction:</span>
                        <span className="font-bold">-14.0 mi</span>
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex justify-between font-bold text-slate-900">
                        <span>Job-Allocated Mileage:</span>
                        <span className="text-emerald-600">44.0 mi ($29.48)</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeIndustryTab === 'logistics' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-6 space-y-4">
                    <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold font-mono">
                      FIELD SERVICES & LOGISTICS
                    </span>
                    <h4 className="text-xl sm:text-2xl font-bold text-slate-900">
                      Territory Dispatch & Real-Time Odometer Capture
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Empower service technicians, repair personnel, and delivery contractors with instant point-to-point mileage verification that eliminates end-of-month reimbursement friction.
                    </p>
                    <ul className="space-y-2.5 text-xs text-slate-700 font-medium">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Automated speed threshold and off-route anomaly alerts</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Driver safety scores and vehicle maintenance reminders</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Instant NACHA ACH payroll disbursement runs</span>
                      </li>
                    </ul>
                  </div>
                  <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 font-mono text-xs space-y-3 shadow-xs">
                    <div className="flex justify-between border-b border-slate-100 pb-2 text-slate-500">
                      <span>TERRITORY #TR-NORTH-04</span>
                      <span className="text-purple-600 font-bold">DISBURSED</span>
                    </div>
                    <div className="space-y-2 text-[11px]">
                      <div className="flex justify-between">
                        <span>Dispatch Stop 1 (Service Call):</span>
                        <span className="font-bold">11.4 mi</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Dispatch Stop 2 (Parts Warehouse):</span>
                        <span className="font-bold">15.8 mi</span>
                      </div>
                      <div className="flex justify-between text-rose-600">
                        <span>Standard Commute Offset:</span>
                        <span className="font-bold">-10.0 mi</span>
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex justify-between font-bold text-slate-900">
                        <span>Net Settled Distance:</span>
                        <span className="text-emerald-600">38.2 mi ($25.59)</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. IRS SECTION 162 COMPLIANCE & FRAUD SHIELD */}
        <section id="compliance" className="min-h-screen flex flex-col justify-center py-16 sm:py-20 lg:py-28 bg-slate-50 border-b border-slate-200/80 scroll-mt-16">
          <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 my-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-semibold shadow-2xs">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-700" />
                  <span>The #1 Corporate Tax Audit Trigger</span>
                </div>

                <h3 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
                  Stop Reimbursing Personal Commutes Tax-Free
                </h3>

                <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed">
                  Most organizations unknowingly violate <strong>IRS Publication 463</strong> by allowing employees to claim their entire round trip from home without subtracting their standard daily commute. In an IRS audit, all non-compliant reimbursements are reclassified as taxable compensation, triggering back payroll taxes, penalties, and interest.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-start space-x-3 shadow-2xs">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900">Automated Section 162 Commute Deduction</div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Our server calculates the driver's normal commute distance to their primary work location and subtracts it automatically from first and last legs.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-start space-x-3 shadow-2xs">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900">Contemporaneous Time & GPS Stamps</div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Meets the strict "contemporaneous record" requirement of Treasury Reg § 1.274-5T with immutable waypoint timestamps.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-start space-x-3 shadow-2xs">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900">Frozen Statutory Rate Snapshots</div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Rates are permanently locked when the trip is logged, preventing rate discrepancies across tax fiscal years.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Side-by-Side Comparison Box */}
              <div className="lg:col-span-6 bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-md space-y-6">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Compliance Comparison Breakdown
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                  {/* Non-compliant Box */}
                  <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 space-y-2.5">
                    <div className="text-rose-800 font-bold font-sans flex items-center gap-1.5 text-sm">
                      <ShieldAlert className="w-4 h-4 text-rose-600" />
                      <span>Manual Spreadsheets</span>
                    </div>
                    <div className="text-slate-600 text-xs">Gross Trip: 65.0 mi</div>
                    <div className="text-rose-700 text-xs font-semibold">Commute Offset: $0.00 (Ignored)</div>
                    <div className="text-slate-900 font-bold border-t border-rose-200 pt-2 text-xs">
                      Payout: $43.55 (IRS Tax Risk)
                    </div>
                  </div>

                  {/* Compliant Box */}
                  <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2.5">
                    <div className="text-emerald-800 font-bold font-sans flex items-center gap-1.5 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>MileageCorp Engine</span>
                    </div>
                    <div className="text-slate-600 text-xs">Gross Trip: 65.0 mi</div>
                    <div className="text-rose-600 text-xs font-semibold">Commute Offset: -12.0 mi</div>
                    <div className="text-emerald-900 font-bold border-t border-emerald-200 pt-2 text-xs">
                      Compliant: $35.51 (Saved +$8.04)
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                      Average Fleet Leakage Saved
                    </span>
                    <span className="text-2xl font-bold text-emerald-400 font-mono">+$1,420 / driver / yr</span>
                  </div>
                  <Link
                    to="/auth/signup"
                    className="px-4 py-2.5 rounded-xl bg-white text-slate-900 font-bold hover:bg-slate-100 transition inline-flex items-center gap-1.5 text-xs shadow-xs"
                  >
                    <span>Protect Fleet</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. INTERACTIVE ROI & ANNUAL COST-SAVINGS CALCULATOR */}
        <section id="calculator" className="min-h-screen flex flex-col justify-center py-16 sm:py-20 lg:py-28 bg-white border-b border-slate-200/80 scroll-mt-16">
          <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 my-auto">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-10 lg:p-14 shadow-xs max-w-6xl mx-auto">
              <div className="flex items-center space-x-3 mb-8">
                <div className="h-11 w-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    Enterprise ROI & Tax Savings Calculator
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Adjust fleet size and monthly mileage to calculate automated annual cost reductions and audit protection
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <div className="flex justify-between text-xs sm:text-sm font-semibold text-slate-700 mb-2">
                      <span>Active Traveling Field Employees / Drivers</span>
                      <span className="text-slate-900 font-bold font-mono">{monthlyDrivers} Drivers</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="500"
                      step="5"
                      value={monthlyDrivers}
                      onChange={(e) => setMonthlyDrivers(Number(e.target.value))}
                      className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs sm:text-sm font-semibold text-slate-700 mb-2">
                      <span>Average Monthly Business Distance / Driver</span>
                      <span className="text-slate-900 font-bold font-mono">{avgMilesPerDriver} Miles / Month</span>
                    </div>
                    <input
                      type="range"
                      min="100"
                      max="3000"
                      step="50"
                      value={avgMilesPerDriver}
                      onChange={(e) => setAvgMilesPerDriver(Number(e.target.value))}
                      className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="p-4 bg-white rounded-xl border border-slate-200 text-xs shadow-2xs">
                      <span className="text-slate-500 block mb-1">Monthly Fleet Mileage</span>
                      <span className="text-lg font-bold text-slate-900 font-mono">
                        {totalMonthlyMiles.toLocaleString()} miles / mo
                      </span>
                    </div>
                    <div className="p-4 bg-white rounded-xl border border-slate-200 text-xs shadow-2xs">
                      <span className="text-slate-500 block mb-1">Annual Mileage Value</span>
                      <span className="text-lg font-bold text-slate-900 font-mono">
                        ${(estimatedReimbursement * 12).toLocaleString()} / yr
                      </span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-slate-900 text-white p-6 sm:p-8 rounded-2xl space-y-6 shadow-md">
                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                      Estimated Annual Audit & Commute Savings
                    </span>
                    <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 tracking-tight font-mono">
                      ${Math.round(automatedSavings * 12).toLocaleString()}
                    </div>
                    <span className="text-xs text-slate-400 mt-1 block">
                      Direct cost savings from automated commute deductions and prevented padding
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-800 text-xs">
                    <div>
                      <span className="text-slate-400 block">Annual Billable Miles</span>
                      <span className="text-base font-bold text-white font-mono">{(totalMonthlyMiles * 12).toLocaleString()} mi</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Staff Hours Saved / Mo</span>
                      <span className="text-base font-bold text-white font-mono">{Math.round(hoursSavedPerMonth)} hrs</span>
                    </div>
                  </div>

                  <Link
                    to="/auth/signup"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white text-slate-900 text-xs sm:text-sm font-bold hover:bg-slate-100 transition shadow-xs"
                  >
                    <span>Start Organization Onboarding</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. TRANSPARENT ENTERPRISE PRICING (WITH FREE TIER INCLUDED) */}
        <section id="pricing" className="min-h-screen flex flex-col justify-center py-16 sm:py-20 lg:py-28 bg-slate-50 border-b border-slate-200/80 scroll-mt-16">
          <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 my-auto">
            <div className="text-center max-w-3xl mx-auto mb-10">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Transparent Pricing
              </h2>
              <h3 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900">
                Simple, Predictable Plans for Every Scale
              </h3>
              <p className="text-xs sm:text-sm md:text-base text-slate-600 mt-2">
                All plans include automated IRS Section 162 commute deductions, multi-stop GPS routing, and immutable audit logs.
              </p>

              {/* Annual Discount Switch */}
              <div className="flex items-center justify-center space-x-3 mt-6">
                <span className={`text-xs font-semibold ${!isAnnualBilling ? 'text-slate-900' : 'text-slate-500'}`}>
                  Monthly Billing
                </span>
                <button
                  type="button"
                  onClick={() => setIsAnnualBilling(!isAnnualBilling)}
                  className={`w-12 h-6 flex items-center rounded-full p-1 transition ${
                    isAnnualBilling ? 'bg-slate-900' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                      isAnnualBilling ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
                <span className={`text-xs font-semibold ${isAnnualBilling ? 'text-slate-900' : 'text-slate-500'}`}>
                  Annual Billing <span className="text-emerald-600 font-bold">(Save 20%)</span>
                </span>
              </div>
            </div>

            {/* Pricing Cards Grid (4 Columns including Free Tier) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 max-w-7xl mx-auto">
              {/* Free Tier */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between shadow-2xs hover:border-slate-300 transition">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">Free Tier</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                      Solo / 1099
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-slate-900 font-mono">$0</span>
                    <span className="text-xs text-slate-500">/ forever</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Essential IRS-compliant mileage logging for solo contractors and independent workers.
                  </p>
                  <ul className="space-y-2.5 text-xs text-slate-700 pt-2 border-t border-slate-100">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>1 Driver seat included</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Up to 30 trip logs / month</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>IRS § 162 Commute Deduction</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Basic CSV trip ledger export</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Standard web app access</span>
                    </li>
                  </ul>
                </div>
                <Link
                  to="/auth/signup"
                  className="mt-6 w-full py-2.5 rounded-xl border border-slate-300 text-slate-900 text-xs font-bold hover:bg-slate-50 transition text-center"
                >
                  Start Free
                </Link>
              </div>

              {/* Starter Tier */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between shadow-2xs hover:border-slate-300 transition">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">Starter Fleet</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold">
                      Up to 15 Drivers
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-slate-900 font-mono">
                      ${isAnnualBilling ? '6' : '8'}
                    </span>
                    <span className="text-xs text-slate-500">/ driver / month</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Perfect for small businesses and regional field teams with manager approvals.
                  </p>
                  <ul className="space-y-2.5 text-xs text-slate-700 pt-2 border-t border-slate-100">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Unlimited monthly trips</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Multi-stop GPS route logging</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Single-manager approval queue</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>IRS Form 2106 PDF workpapers</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Mobile web & GPS telemetry</span>
                    </li>
                  </ul>
                </div>
                <Link
                  to="/auth/signup"
                  className="mt-6 w-full py-2.5 rounded-xl border border-slate-300 text-slate-900 text-xs font-bold hover:bg-slate-50 transition text-center"
                >
                  Start 14-Day Trial
                </Link>
              </div>

              {/* Professional Tier (Highlighted) */}
              <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xl relative border border-slate-800">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 px-3 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider">
                  Most Popular
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-100">Professional Scale</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold">
                      Growth
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-emerald-400 font-mono">
                      ${isAnnualBilling ? '10' : '12'}
                    </span>
                    <span className="text-xs text-slate-400">/ driver / month</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    For scaling enterprises with multi-level approval workflows and payroll ACH integration.
                  </p>
                  <ul className="space-y-2.5 text-xs text-slate-300 pt-2 border-t border-slate-800">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Everything in Starter</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>NACHA ACH direct bank file export</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Multi-stage department sign-offs</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Custom cost-center & CRM tagging</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>SHA-256 cryptographic audit logs</span>
                    </li>
                  </ul>
                </div>
                <Link
                  to="/auth/signup"
                  className="mt-6 w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition text-center shadow-xs"
                >
                  Get Started
                </Link>
              </div>

              {/* Enterprise Custom Tier */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between shadow-2xs hover:border-slate-300 transition">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">Custom Enterprise</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[10px] font-bold">
                      Global
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-slate-900 font-mono">Custom</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Dedicated environments for large fleets with SSO, custom ERP integrations, and SLA guarantees.
                  </p>
                  <ul className="space-y-2.5 text-xs text-slate-700 pt-2 border-t border-slate-100">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Unlimited drivers & custom rates</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>SAML 2.0 / Okta / Azure AD SSO</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Direct NetSuite, SAP & Workday API sync</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Dedicated Account Manager & 99.99% SLA</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Custom compliance rules engine</span>
                    </li>
                  </ul>
                </div>
                <Link
                  to="/auth/signup"
                  className="mt-6 w-full py-2.5 rounded-xl border border-slate-300 text-slate-900 text-xs font-bold hover:bg-slate-50 transition text-center"
                >
                  Contact Sales
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 7. INTERACTIVE FAQ ACCORDION */}
        <section id="faq" className="min-h-screen flex flex-col justify-center py-16 sm:py-20 lg:py-28 bg-white border-b border-slate-200/80 scroll-mt-16">
          <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 my-auto">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Compliance & Technical Questions
              </h2>
              <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Frequently Asked Questions
              </h3>
            </div>

            <div className="space-y-3">
              {FAQS.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={index}
                    className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/60 transition"
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(index)}
                      className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-slate-900 hover:bg-slate-100/80 transition"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-slate-900' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="px-4 sm:px-5 pb-4 sm:pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-200/60 bg-white"
                        >
                          {faq.a}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. FINAL CONVERSION BANNER */}
        <section className="min-h-[70vh] flex flex-col justify-center py-16 sm:py-20 lg:py-28 bg-gradient-to-b from-slate-50/50 via-white to-slate-50/60 text-slate-900 border-t border-slate-200/80">
          <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 my-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50/80 border border-emerald-200 text-emerald-800 text-xs font-semibold shadow-2xs backdrop-blur-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Full IRS Section 162 Accountable Plan Protection</span>
            </div>
            
            <h3 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-[-0.03em] text-slate-900 leading-[1.18] max-w-2xl mx-auto">
              Ready to Modernize Your Fleet Reimbursement?
            </h3>
            
            <p className="text-xs sm:text-sm md:text-base text-slate-600 max-w-xl mx-auto font-normal leading-relaxed">
              Join leading healthcare organizations, field engineering companies, and enterprise sales teams who have eliminated spreadsheet fraud.
            </p>
            
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/auth/signup"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 transition-all shadow-xs hover:shadow-md active:scale-[0.98] text-xs sm:text-sm"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/auth/login"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-[0.98] text-xs sm:text-sm shadow-2xs"
              >
                <span>Sign In to Workspace</span>
              </Link>
            </div>

            <p className="text-[11px] text-slate-400 font-medium pt-1">
              No credit card required • Instant automated compliance setup • SOC-2 certified
            </p>
          </div>
        </section>
      </main>

      {/* Enterprise Footer */}
      <footer className="bg-white border-t border-slate-200 py-10">
        <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
              <Car className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm text-slate-900 block leading-tight">
                MileageCorp Enterprise Platform
              </span>
              <span className="text-[11px] text-slate-500">
                IRS Section 162 Accountable Plan & Fleet Governance © 2026.
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-6 text-xs font-semibold text-slate-600">
            <Link to="/auth/login" className="hover:text-slate-900 transition">Employee Login</Link>
            <Link to="/auth/signup" className="hover:text-slate-900 transition">Register Organization</Link>
            <Link to="/app/compliance/tax" className="hover:text-slate-900 transition">IRS Form 2106</Link>
            <a href="#compliance" className="hover:text-slate-900 transition">Tax Rules</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
