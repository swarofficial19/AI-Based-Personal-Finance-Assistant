import React from 'react';
import { 
  ArrowRight, 
  TrendingUp, 
  PieChart, 
  Bot, 
  Target, 
  CheckCircle2
} from 'lucide-react';

interface LandingHeroProps {
  onGetStarted?: () => void;
  onOpenLogin?: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({ 
  onGetStarted, 
  onOpenLogin
}) => {
  const handleLaunch = () => {
    if (onOpenLogin) {
      onOpenLogin();
    } else if (onGetStarted) {
      onGetStarted();
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900">
      {/* Background soft geometric aura */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[600px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-emerald-500/10 via-teal-500/10 to-indigo-500/10 blur-3xl" />
      
      {/* Header bar on landing */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-bold tracking-tight text-slate-900">FinTracker</span>
            </div>
            <p className="text-xs text-slate-500">AI-Based Personal Finance & Investment Assistant</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            id="landing-signin-nav-btn"
            onClick={handleLaunch}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 shadow-xs transition hover:bg-slate-50 hover:border-slate-400"
          >
            Sign In with Google
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-5xl px-6 pt-10 pb-20 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-6xl">
          Intelligent Money Management
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
          Log daily transactions in ₹, track SIP milestones, analyze 50/30/20 budget distributions, and unlock personalized wealth strategies powered by <strong>Google Gemini AI</strong> and <strong>Firebase Firestore</strong>.
        </p>

        {/* CTA Buttons */}
        <div className="mt-8 flex items-center justify-center">
          <button
            id="landing-cta-start-btn"
            onClick={handleLaunch}
            className="group flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-600 px-8 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition-all hover:bg-emerald-700 hover:shadow-emerald-600/35 active:scale-95"
          >
            <span>Get Started with Google Sign In</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* Value Props Grid */}
        <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 text-left">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-emerald-500/40">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <TrendingUp className="h-5 w-5" />
            </div>
            <h3 className="mt-3.5 text-sm font-bold text-slate-900">Income & Expense Sync</h3>
            <p className="mt-1.5 text-xs text-slate-500 leading-normal">
              Real-time Firestore tracking with UPI, cards, cash filters, and 50/30/20 budget analysis.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-indigo-500/40">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
              <Bot className="h-5 w-5" />
            </div>
            <h3 className="mt-3.5 text-sm font-bold text-slate-900">Gemini AI Advisor</h3>
            <p className="mt-1.5 text-xs text-slate-500 leading-normal">
              Deep contextual advice on SIPs, Tax Regimes, PPF, emergency funds, and spending leaks.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-teal-500/40">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
              <PieChart className="h-5 w-5" />
            </div>
            <h3 className="mt-3.5 text-sm font-bold text-slate-900">Dynamic Asset Allocation</h3>
            <p className="mt-1.5 text-xs text-slate-500 leading-normal">
              Algorithmic and AI portfolio recommendations across Mutual Funds, FDs, Gold, and Equity.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-amber-500/40">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Target className="h-5 w-5" />
            </div>
            <h3 className="mt-3.5 text-sm font-bold text-slate-900">Savings Goals Tracker</h3>
            <p className="mt-1.5 text-xs text-slate-500 leading-normal">
              Set deadlines, compute required monthly savings, and celebrate milestones.
            </p>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>Google Authentication Only</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>Local PIN App Lock</span>
          </div>
        </div>
      </main>
    </div>
  );
};

