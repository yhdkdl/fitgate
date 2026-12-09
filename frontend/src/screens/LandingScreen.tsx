import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Building2,
  CalendarCheck,
  Check,
  CreditCard,
  Dumbbell,
  ExternalLink,
  Layers,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import { PLATFORM_PRICING_TIERS } from "../config/platformPricing";
import { buildTenantUrl, validateSubdomain } from "../utils/tenant";
import { ThemeToggle } from "../components/ui/ThemeToggle";

export const LandingScreen: React.FC = () => {
  const [gymSubdomain, setGymSubdomain] = useState("");
  const [gymError, setGymError] = useState<string | null>(null);

  // SEO: Update page title and meta description
  useEffect(() => {
    document.title = "FitGate — All-in-One Gym Operating System";
    let metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc ? metaDesc.getAttribute("content") : null;
    const descriptionText =
      "FitGate is the all-in-one gym management operating system for Ethiopian fitness centers. Streamline membership management, QR check-in, attendance, trainer tools, and online payments.";

    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute("content", descriptionText);

    return () => {
      if (prevDesc !== null && metaDesc) {
        metaDesc.setAttribute("content", prevDesc);
      }
    };
  }, []);

  const handleGoToGym = (e: React.FormEvent) => {
    e.preventDefault();
    setGymError(null);

    const validation = validateSubdomain(gymSubdomain);
    if (!validation.valid || !validation.subdomain) {
      setGymError(
        validation.error ||
          "Please enter a valid gym subdomain (letters, numbers, and hyphens only)."
      );
      return;
    }

    const destinationUrl = buildTenantUrl(validation.subdomain);
    if (typeof window !== "undefined") {
      window.location.assign(destinationUrl);
    }
  };

  const currentHost =
    typeof window !== "undefined" ? window.location.hostname : "localhost";
  const currentPort =
    typeof window !== "undefined" && window.location.port
      ? `:${window.location.port}`
      : "";
  const domainPreview =
    currentHost === "localhost" || currentHost === "127.0.0.1"
      ? `.localhost${currentPort}`
      : `.${currentHost}${currentPort}`;

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 selection:bg-blue-600 selection:text-white flex flex-col font-sans w-full overflow-x-hidden transition-colors">
      {/* B2B Platform Announcement Bar */}
      <div className="w-full bg-slate-900 dark:bg-slate-950 text-slate-300 px-4 sm:px-8 lg:px-12 py-2.5 text-xs border-b border-slate-800">
        <div className="w-full max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold text-white">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>FitGate Cloud Platform for Gym Owners</span>
            </span>
            <span className="hidden sm:inline-block text-slate-600">•</span>
            <span className="hidden sm:inline-block text-slate-300">
              Built for Ethiopian Fitness Centers • Chapa, Telebirr &amp; CBE
              Birr Ready
            </span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="#find-gym"
              className="text-slate-300 hover:text-white transition font-medium"
            >
              Looking for your gym&apos;s member login?
            </a>
            <Link
              to="/request-demo"
              className="text-blue-400 hover:text-blue-300 transition font-bold"
            >
              Book Onboarding &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Clean Light/Dark SaaS Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 w-full transition-colors">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-20 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-3 text-slate-900 dark:text-white hover:opacity-90 transition focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg p-1"
            aria-label="FitGate Platform Home"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white font-black shadow-md shadow-blue-600/20">
              <Dumbbell className="w-6 h-6 stroke-[2.25]" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight block leading-tight text-slate-900 dark:text-white">
                Fit
                <span className="text-blue-600 dark:text-blue-400">Gate</span>
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block leading-tight">
                SaaS Platform for Gyms
              </span>
            </div>
          </Link>

          <nav
            aria-label="Platform navigation"
            className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600 dark:text-slate-300"
          >
            <a
              href="#features"
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors py-2 focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors py-2 focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
            >
              How It Works
            </a>
            <a
              href="#pricing"
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors py-2 focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
            >
              Pricing
            </a>
            <a
              href="#find-gym"
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors py-2 focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
            >
              Go to My Gym
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              to="/request-demo"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-md shadow-blue-600/20 transition-all focus-visible:ring-2 focus-visible:ring-blue-600 min-h-[44px]"
            >
              <span>Request a Demo</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full">
        {/* B2B SaaS Hero Section (Light & Dark Theme Adaptive) */}
        <section className="relative overflow-hidden w-full border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-white via-[#F8FAFC] to-[#EFF6FF]/60 dark:from-[#0B1120] dark:via-[#0F172A] dark:to-[#111C33]">
          {/* Subtle SaaS architectural grid backdrop */}
          <div
            className="absolute inset-0 pointer-events-none opacity-45 dark:opacity-20"
            style={{
              backgroundImage: "radial-gradient(#CBD5E1 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />

          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
              {/* Left Column: B2B SaaS Value Proposition */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/30 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  <Layers className="w-3.5 h-3.5" />
                  <span>B2B Software for Fitness Operators</span>
                </div>

                <h1 className="text-4xl sm:text-5xl xl:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.08]">
                  The Modern All-in-One{" "}
                  <span className="text-blue-600 dark:text-blue-400">
                    Operating System
                  </span>{" "}
                  for Gyms
                </h1>

                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  Launch your own branded gym portal on its dedicated subdomain.
                  Automate dynamic QR check-ins, Chapa and bank-transfer
                  receipts, trainer rosters, and AI workout plans—all in one
                  cloud workspace built for Ethiopian gyms.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                  <Link
                    to="/request-demo"
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 text-base font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-lg shadow-blue-600/25 transition-all focus-visible:ring-2 focus-visible:ring-blue-600 min-h-[50px]"
                  >
                    <span>Request a Demo</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>

                  <a
                    href="#find-gym"
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 text-base font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 rounded-xl transition-all focus-visible:ring-2 focus-visible:ring-blue-600 min-h-[50px] shadow-sm"
                  >
                    <span>Go to My Gym</span>
                    <ExternalLink className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                  </a>
                </div>

                {/* Key Platform Metrics */}
                <div className="pt-6 grid grid-cols-3 gap-6 border-t border-slate-200 dark:border-slate-800 max-w-lg">
                  <div>
                    <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                      99.9%
                    </div>
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
                      System Uptime
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">
                      2.4s
                    </div>
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
                      QR Entry Speed
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
                      100%
                    </div>
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
                      Audit-Proof
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: FitGate SaaS Platform Live Console Preview */}
              <div className="lg:col-span-6">
                <div className="relative rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden">
                  {/* Mock Browser Top Bar showing White-Label Subdomain */}
                  <div className="bg-slate-950 border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                    </div>
                    <div className="flex-1 max-w-xs mx-auto bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-1 text-[11px] font-mono text-slate-300 flex items-center justify-center gap-1.5">
                      <Lock className="w-3 h-3 text-emerald-400" />
                      <span>yourgym.fitgate.tebebtech.com</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      Isolated Tenant
                    </span>
                  </div>

                  {/* Mock Platform Workspace Content */}
                  <div className="p-6 space-y-5 bg-gradient-to-br from-slate-900 via-[#0F172A] to-slate-900 text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Gym Owner Control Tower
                        </div>
                        <div className="text-lg font-bold text-white">
                          Monthly Operations Overview
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        <TrendingUp className="w-3.5 h-3.5" />
                        +18.4% Growth
                      </span>
                    </div>

                    {/* KPI Mini Row */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-xl bg-slate-800/70 border border-slate-700/70 p-3.5">
                        <div className="text-[11px] text-slate-400">
                          Active Members
                        </div>
                        <div className="text-xl font-black text-white mt-0.5">
                          384
                        </div>
                        <div className="text-[10px] text-emerald-400 font-semibold mt-0.5">
                          QR Passes Active
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-800/70 border border-slate-700/70 p-3.5">
                        <div className="text-[11px] text-slate-400">
                          Monthly Revenue
                        </div>
                        <div className="text-xl font-black text-white mt-0.5">
                          482k ETB
                        </div>
                        <div className="text-[10px] text-blue-400 font-semibold mt-0.5">
                          Chapa + Cash + Bank
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-800/70 border border-slate-700/70 p-3.5">
                        <div className="text-[11px] text-slate-400">
                          AI Plans Ready
                        </div>
                        <div className="text-xl font-black text-white mt-0.5">
                          64
                        </div>
                        <div className="text-[10px] text-indigo-300 font-semibold mt-0.5">
                          Trainer Approved
                        </div>
                      </div>
                    </div>

                    {/* Visual Chart + Live Activity Split */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-300">
                            6-Month Revenue Trend
                          </span>
                          <span className="text-blue-400 font-mono text-[11px]">
                            ETB
                          </span>
                        </div>
                        <div className="flex items-end gap-2 h-20 pt-2">
                          {[38, 52, 47, 68, 79, 96].map((pct, idx) => (
                            <div
                              key={idx}
                              className="flex-1 rounded-t-md bg-gradient-to-t from-blue-600 to-cyan-400"
                              style={{ height: `${pct}%` }}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 space-y-2.5">
                        <div className="text-xs font-semibold text-slate-300">
                          Live Gate &amp; Payment Feed
                        </div>
                        <div className="flex items-center justify-between text-[11px] bg-slate-900/90 rounded-lg px-2.5 py-2 border border-slate-800">
                          <span className="flex items-center gap-1.5 text-slate-200">
                            <QrCode className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Front Desk QR Check-In</span>
                          </span>
                          <span className="text-emerald-400 font-bold">
                            Admitted
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] bg-slate-900/90 rounded-lg px-2.5 py-2 border border-slate-800">
                          <span className="flex items-center gap-1.5 text-slate-200">
                            <CreditCard className="w-3.5 h-3.5 text-blue-400" />
                            <span>Telebirr via Chapa</span>
                          </span>
                          <span className="text-blue-300 font-bold">
                            2,500 ETB
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Platform Architecture Highlight Strip */}
        <div className="w-full bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-6">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  RFC 6761 Subdomains
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Dedicated web address
                </div>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  Offline-First Gate
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Zero queue bottlenecks
                </div>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  AI Ethiopian Plans
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Custom nutrition &amp; lifts
                </div>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  Multi-Branch Ready
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Seamless member roaming
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Core Platform Capabilities Section */}
        <section
          id="features"
          className="w-full py-20 sm:py-24 border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1120]"
        >
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 block mb-2">
                Core Gym Management Suite
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                Everything You Need to Run Your Gym
              </h2>
              <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg mt-3">
                FitGate brings your entire facility onto a unified, secure cloud
                platform designed specifically for Ethiopian fitness operations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {/* Feature 1: Membership Management */}
              <div className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-lg transition-all flex flex-col justify-between">
                <div>
                  <div className="h-48 bg-gradient-to-br from-blue-50 via-indigo-50 to-white dark:from-slate-800/80 dark:via-slate-900 dark:to-slate-950 border-b border-slate-100 dark:border-slate-800 p-5 flex flex-col justify-between relative">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
                        <CalendarCheck className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                        Auto-Renewal Alerts
                      </span>
                    </div>
                    <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 p-3 shadow-xs space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
                        <span>Monthly Unlimited</span>
                        <span className="text-blue-600 dark:text-blue-400">
                          2,500 ETB
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span>Status: Active • 24 days left</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                          Freeze Ready
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      Membership Management
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Easily create customized membership plans, register new
                      members at the front desk or self-service, monitor
                      expirations, and handle membership freeze requests
                      smoothly.
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    <span>Manage Plans &amp; Expiries</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

              {/* Feature 2: Contactless QR Check-In */}
              <div className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-lg transition-all flex flex-col justify-between">
                <div>
                  <div className="h-48 bg-gradient-to-br from-emerald-50 via-teal-50 to-white dark:from-slate-800/80 dark:via-slate-900 dark:to-slate-950 border-b border-slate-100 dark:border-slate-800 p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                        <QrCode className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-900 dark:bg-slate-800 text-white font-mono">
                        90s TOKEN
                      </span>
                    </div>
                    <div className="bg-slate-900 dark:bg-slate-950 text-white rounded-xl p-3 flex items-center gap-3 shadow-xs border border-slate-800">
                      <div className="w-11 h-11 rounded-lg bg-white text-slate-900 flex items-center justify-center shrink-0">
                        <QrCode className="w-7 h-7" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">
                          Instant Entrance Pass Verified
                        </div>
                        <div className="text-[11px] text-emerald-400 font-medium">
                          Anti-screenshot HMAC-SHA256
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      QR Check-in &amp; Attendance
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Eliminate manual sign-in books with dynamic QR passes.
                      Front-desk reception scans member codes in seconds,
                      verifies active subscription status, and prevents
                      unauthorized entry.
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    <span>Offline-First Gate Engine</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

              {/* Feature 3: Trainer Tools */}
              <div className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-lg transition-all flex flex-col justify-between">
                <div>
                  <div className="h-48 bg-gradient-to-br from-violet-50 via-purple-50 to-white dark:from-slate-800/80 dark:via-slate-900 dark:to-slate-950 border-b border-slate-100 dark:border-slate-800 p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
                        <Dumbbell className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300">
                        Client Biometrics
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-center">
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          Weight
                        </div>
                        <div className="text-sm font-black text-slate-900 dark:text-white">
                          74.5 kg
                        </div>
                      </div>
                      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-center">
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          Waist
                        </div>
                        <div className="text-sm font-black text-slate-900 dark:text-white">
                          79 cm
                        </div>
                      </div>
                      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-center">
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          Est. BF%
                        </div>
                        <div className="text-sm font-black text-indigo-600 dark:text-indigo-400">
                          14.2%
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      Trainer Tools &amp; Body Metrics
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Empower trainers with client rosters and standardized body
                      measurement tracking (weight, height, waist, neck, hip) to
                      professionally record progress and calculate estimates.
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    <span>Roster &amp; Metric Logs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

              {/* Feature 4: AI Personal Training Plans */}
              <div className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-lg transition-all flex flex-col justify-between">
                <div>
                  <div className="h-48 bg-gradient-to-br from-sky-50 via-blue-50 to-white dark:from-slate-800/80 dark:via-slate-900 dark:to-slate-950 border-b border-slate-100 dark:border-slate-800 p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-sm">
                        <Bot className="w-5 h-5" />
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300">
                        <Sparkles className="w-3 h-3" />
                        Trainer-in-the-Loop
                      </span>
                    </div>
                    <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1.5 shadow-xs">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        Week 4: Hypertrophy + Ethiopian Fasting Nutrition
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold">
                          Injury Safe
                        </span>
                        <span>Equipment Matched • Approved</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      AI Personal Training Plans
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Generate customized workout plans based on individual
                      member goals, equipment, and medical background, certified
                      and approved by professional gym trainers before delivery.
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    <span>Trainer-Approved AI</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

              {/* Feature 5: Integrated Payments (Chapa, Telebirr & CBE Birr) */}
              <div className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-lg transition-all flex flex-col justify-between">
                <div>
                  <div className="h-48 overflow-hidden relative bg-slate-900 border-b border-slate-100 dark:border-slate-800">
                    <img
                      src="/images/chapa-payments-preview.svg"
                      alt="Digital Payments Telebirr Chapa"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 w-10 h-10 rounded-xl bg-slate-950/80 backdrop-blur-xs flex items-center justify-center text-emerald-400 border border-slate-700">
                      <CreditCard className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      Online &amp; Manual Payments
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Accept seamless digital payments via Chapa supporting
                      Telebirr, CBE Birr, and cards, alongside verified manual
                      cash and bank transfer recording with immutable receipts.
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    <span>Cash, Chapa &amp; Banks</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

              {/* Feature 6: Multi-Branch Management */}
              <div className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-lg transition-all flex flex-col justify-between">
                <div>
                  <div className="h-48 bg-gradient-to-br from-amber-50 via-orange-50 to-white dark:from-slate-800/80 dark:via-slate-900 dark:to-slate-950 border-b border-slate-100 dark:border-slate-800 p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shadow-sm">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300">
                        Unified Tenant
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-100">
                          Bole Atlas Flagship
                        </span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                          Online
                        </span>
                      </div>
                      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-100">
                          Kazanchis Studio
                        </span>
                        <span className="text-blue-600 dark:text-blue-400 font-semibold">
                          Roaming Enabled
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      Multi-Branch Gym Networks
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Operate multiple gym facilities under one unified domain.
                      Configure branch-scoped staff accounts and offer
                      all-access plans allowing members to roam across
                      locations.
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    <span>Centralized Governance</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Platform Operational Scale & Partner Reviews */}
        <section className="w-full py-20 sm:py-24 border-b border-slate-800 bg-slate-900 text-white">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-blue-400 block">
                  Built for Serious Facility Operators
                </span>
                <h2 className="text-3xl sm:text-4xl font-black uppercase leading-tight">
                  Trusted by Forward-Thinking Ethiopian Gym Owners
                </h2>
                <p className="text-slate-300 text-base leading-relaxed">
                  FitGate automates recurring membership sweeps, eliminates gate
                  fraud with dynamic 90-second QR codes, and delivers automated
                  Telegram broadcast notices so your team focuses on members.
                </p>
              </div>

              <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-slate-800/70 border border-slate-700 p-5">
                  <div className="text-3xl font-black text-white">150K+</div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
                    Check-ins Logged
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-800/70 border border-slate-700 p-5">
                  <div className="text-3xl font-black text-blue-400">12+</div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
                    Supported Ethiopian Banks
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-800/70 border border-slate-700 p-5">
                  <div className="text-3xl font-black text-emerald-400">
                    99.98%
                  </div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
                    Platform Uptime
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-800/70 border border-slate-700 p-5">
                  <div className="text-3xl font-black text-white">24/7</div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
                    Automated Telegram Alerts
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed mb-6 italic">
                    &quot;FitGate completely transformed our front desk. The
                    dynamic QR scanner cleared morning entrance bottlenecks and
                    eliminated non-member access right from day one.&quot;
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-slate-700">
                  <div className="w-10 h-10 rounded-full bg-blue-500/20 text-blue-300 flex items-center justify-center font-bold text-sm">
                    DM
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">
                      Dawit Mengistu
                    </div>
                    <div className="text-xs text-slate-400">
                      Owner, Bole Medhanialem Fitness
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed mb-6 italic">
                    &quot;Telebirr, CBE Birr, and Chapa integration saved us
                    countless hours of manual bank reconciliation. Cash receipts
                    and digital settlements stay 100% auditable.&quot;
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-slate-700">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-sm">
                    ST
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">
                      Selamawit Tadesse
                    </div>
                    <div className="text-xs text-slate-400">
                      Operations Manager, Kazanchis Hub
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed mb-6 italic">
                    &quot;Our coaches actively log measurements and generate
                    customized workout routines using the AI plan builder.
                    Client engagement and retention rose noticeably.&quot;
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-slate-700">
                  <div className="w-10 h-10 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold text-sm">
                    MB
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">
                      Michael Bekele
                    </div>
                    <div className="text-xs text-slate-400">
                      Head Trainer, Atlas Performance
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="how-it-works"
          className="w-full py-20 sm:py-24 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]"
        >
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 block mb-2">
                Rapid Onboarding
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                How It Works
              </h2>
              <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg mt-3">
                Getting started with FitGate is simple, guided, and requires
                zero hardware installation or software maintenance.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center mb-6 text-xl shadow-md shadow-blue-600/20">
                    1
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
                    Request a Demo
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Submit your gym name, preferred plan, and contact details.
                    Our onboarding team walks you through the platform live.
                  </p>
                </div>
                <div className="pt-5 mt-6 border-t border-slate-200 dark:border-slate-800">
                  <Link
                    to="/request-demo"
                    className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 inline-flex items-center gap-1.5"
                  >
                    <span>Start Demo Intake</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center mb-6 text-xl shadow-md shadow-blue-600/20">
                    2
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
                    Setup After Payment
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Upon bank transfer confirmation, FitGate provisions your
                    isolated tenant workspace, configures branding, and emails
                    your owner setup link.
                  </p>
                </div>
                <div className="pt-5 mt-6 border-t border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Auto-Provisioned in &lt;15 Mins
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center mb-6 text-xl shadow-md shadow-blue-600/20">
                    3
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
                    Your Gym Gets Its Own Address
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Your gym launches at its dedicated web address (e.g.,{" "}
                    <code className="text-xs bg-white dark:bg-slate-950 px-2 py-0.5 rounded text-blue-700 dark:text-blue-300 font-mono border border-slate-200 dark:border-slate-700">
                      yourgym.fitgate.tebebtech.com
                    </code>
                    ). Members and staff sign in right away from any phone or
                    PC.
                  </p>
                </div>
                <div className="pt-5 mt-6 border-t border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Custom White-Label Portal
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section
          id="pricing"
          className="w-full py-20 sm:py-24 border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950"
        >
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 block mb-2">
                Transparent Subscriptions
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                Simple, Predictable Yearly Pricing
              </h2>
              <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg mt-3">
                All plans are billed yearly in Ethiopian Birr. Includes cloud
                hosting, SSL security, automated backups, and onboarding
                support.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-8 items-stretch">
              {PLATFORM_PRICING_TIERS.filter((tier) => tier.id !== "pro").map(
                (tier) => {
                  const isPopular = tier.popular;
                  return (
                    <div
                      key={tier.id}
                      className={`rounded-2xl p-8 sm:p-10 flex flex-col justify-between transition-all ${
                        isPopular
                          ? "bg-white dark:bg-slate-900 border-2 border-blue-600 dark:border-blue-500 shadow-2xl shadow-blue-600/10 relative"
                          : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
                      }`}
                    >
                      <div>
                        {tier.badge && (
                          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-blue-600 text-white mb-4 shadow-sm">
                            {tier.badge}
                          </span>
                        )}
                        <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase mb-1">
                          {tier.name}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
                          {tier.tagline}
                        </p>

                        <div className="mb-6 pb-6 border-b border-slate-200 dark:border-slate-800">
                          <span className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white">
                            {tier.pricePerYearETB.toLocaleString()}
                          </span>
                          <span className="text-blue-600 dark:text-blue-400 font-bold text-sm ml-2 uppercase">
                            ETB / year
                          </span>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Transparent yearly rate &bull; No hidden fees
                          </div>
                        </div>

                        <div className="space-y-3 mb-8">
                          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            What&apos;s Included
                          </div>
                          {tier.features.map((feature, idx) => (
                            <div
                              key={idx}
                              className="flex items-start gap-2.5 text-sm"
                            >
                              {feature.included ? (
                                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                              ) : (
                                <X className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" />
                              )}
                              <span
                                className={
                                  feature.included
                                    ? "text-slate-700 dark:text-slate-200"
                                    : "text-slate-400 dark:text-slate-600 line-through"
                                }
                              >
                                {feature.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Link
                          to="/request-demo"
                          state={{ desiredTier: tier.id }}
                          className={`w-full inline-flex items-center justify-center gap-2 px-6 py-4 text-sm font-bold uppercase tracking-wider rounded-xl transition-all focus-visible:ring-2 focus-visible:ring-blue-600 min-h-[48px] ${
                            isPopular
                              ? "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-600/20"
                              : "bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-800 dark:hover:bg-slate-700"
                          }`}
                        >
                          <span>Request a Demo</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </section>

        {/* "Go to My Gym" Box Section */}
        <section
          id="find-gym"
          className="w-full py-20 sm:py-24 bg-white dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800"
        >
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
            <div className="max-w-xl mx-auto bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-10 shadow-sm relative overflow-hidden">
              <div className="text-center mb-8">
                <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400 mx-auto flex items-center justify-center mb-4 border border-blue-200 dark:border-blue-500/30">
                  <Building2 className="w-7 h-7" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-2">
                  Go to My Gym
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Already a member or staff at a gym using FitGate? Enter your
                  gym&apos;s subdomain name to jump straight to its portal.
                </p>
              </div>

              <form onSubmit={handleGoToGym} className="space-y-4">
                <div>
                  <label
                    htmlFor="gym-subdomain-input"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2"
                  >
                    Gym Subdomain
                  </label>
                  <div className="flex rounded-xl shadow-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus-within:ring-2 focus-within:ring-blue-600 overflow-hidden">
                    <span className="inline-flex items-center px-3.5 text-slate-500 dark:text-slate-400 text-xs font-mono select-none bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
                      https://
                    </span>
                    <input
                      id="gym-subdomain-input"
                      type="text"
                      maxLength={63}
                      value={gymSubdomain}
                      onChange={(e) => {
                        setGymSubdomain(e.target.value);
                        if (gymError) setGymError(null);
                      }}
                      placeholder="e.g. bolehub"
                      aria-invalid={!!gymError}
                      aria-describedby={
                        gymError ? "gym-subdomain-error" : undefined
                      }
                      className="block w-full min-w-0 flex-1 border-0 bg-transparent py-3 px-3.5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:ring-0 focus:outline-none min-h-[44px]"
                      aria-label="Gym Subdomain"
                    />
                    <span className="inline-flex items-center px-3.5 text-slate-500 dark:text-slate-400 text-xs font-mono select-none bg-slate-50 dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800">
                      {domainPreview}
                    </span>
                  </div>
                </div>

                {gymError && (
                  <div
                    id="gym-subdomain-error"
                    role="alert"
                    className="p-3.5 text-sm rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                    <span>{gymError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-md shadow-blue-600/20 transition-all focus-visible:ring-2 focus-visible:ring-blue-600 min-h-[46px]"
                >
                  <span>Go to Gym</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* Pre-Footer SaaS Banner */}
        <section className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 py-14 text-white">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
              <div>
                <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
                  Ready to Elevate Your Fitness Center?
                </h3>
                <p className="text-blue-100 font-medium text-sm sm:text-base mt-1">
                  Join leading Ethiopian gyms streamlining member check-in and
                  automated billing today.
                </p>
              </div>
              <Link
                to="/request-demo"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl text-base font-bold bg-white text-blue-700 hover:bg-blue-50 shadow-xl transition-all min-h-[50px]"
              >
                <span>Request a Demo</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Clean SaaS Platform Footer */}
      <footer className="w-full bg-slate-950 text-slate-300 border-t border-slate-800 py-14">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black">
                <Dumbbell className="w-5 h-5 stroke-[2.25]" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight text-white block">
                  Fit<span className="text-blue-400">Gate</span>
                </span>
                <span className="text-xs text-slate-400">
                  All-in-One Gym Operating System
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-semibold text-slate-400">
              <a
                href="#features"
                className="hover:text-white transition-colors py-1"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="hover:text-white transition-colors py-1"
              >
                How It Works
              </a>
              <a
                href="#pricing"
                className="hover:text-white transition-colors py-1"
              >
                Pricing
              </a>
              <Link
                to="/request-demo"
                className="hover:text-white transition-colors py-1"
              >
                Request a Demo
              </Link>
              <Link
                to="/login"
                className="text-slate-500 hover:text-white underline text-xs py-1 focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                aria-label="Platform sign in"
              >
                Platform sign in
              </Link>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div>
              &copy; 2026 FitGate Platform. All rights reserved. Designed for
              Ethiopian Gyms.
            </div>
            <div className="flex items-center gap-6">
              <span>Security: RFC 6761 &bull; AutoSSL</span>
              <span>Payments: Chapa &bull; Telebirr &bull; CBE Birr</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
