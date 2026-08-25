import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  Sparkles, 
  PieChart, 
  ShieldCheck, 
  Coins, 
  Building2, 
  ChevronRight, 
  Layers, 
  Calculator,
  RefreshCw,
  Info,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Doughnut } from 'react-chartjs-2';
import '../../utils/chartConfig';
import { useFinance } from '../../context/FinanceContext';
import { useAuth } from '../../context/AuthContext';
import { RiskAppetite, InvestmentHorizon, AssetAllocationItem } from '../../types';
import { formatINR, formatCompactINR } from '../../utils/formatters';

export const InvestmentsTab: React.FC = () => {
  const { metrics, goals } = useFinance();
  const { userProfile } = useAuth();

  // User input states for dynamic calculation
  const [riskTolerance, setRiskTolerance] = useState<RiskAppetite>('Moderate');
  const [horizon, setHorizon] = useState<InvestmentHorizon>('Long-term (3+ years)');
  const [customSurplus, setCustomSurplus] = useState<string>(
    metrics.netSavings > 0 ? metrics.netSavings.toString() : '20000'
  );

  // Gemini AI Strategy generation state
  const [aiInsights, setAiInsights] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const investableMonthly = parseFloat(customSurplus) || 0;

  // Algorithmic Asset Allocation tailored for Indian markets
  const assetAllocation = useMemo<AssetAllocationItem[]>(() => {
    if (riskTolerance === 'Conservative') {
      return [
        {
          name: 'Fixed Income & Debt (PPF / High-Rate FDs)',
          percentage: 45,
          monthlyAmount: Math.round(investableMonthly * 0.45),
          category: 'Debt & Fixed Income',
          color: '#3b82f6',
          description: 'Government backed security via PPF (7.1% tax-free), RBI Floating Bonds, and DICGC insured FDs.',
          popularInstruments: ['Public Provident Fund (PPF)', 'HDFC/SBI 3-Yr FDs', 'Corporate Debt Funds'],
        },
        {
          name: 'Conservative Hybrid & Large-Cap Index',
          percentage: 30,
          monthlyAmount: Math.round(investableMonthly * 0.30),
          category: 'Equity',
          color: '#10b981',
          description: 'Nifty 50 Index funds providing steady low-volatility equity growth.',
          popularInstruments: ['UTI Nifty 50 Index Fund', 'ICICI Pru Equity & Debt Hybrid'],
        },
        {
          name: 'Sovereign Gold & Gold ETFs',
          percentage: 15,
          monthlyAmount: Math.round(investableMonthly * 0.15),
          category: 'Gold & Commodities',
          color: '#f59e0b',
          description: 'Inflation hedge with Sovereign Gold Bonds (2.5% annual interest + capital gains).',
          popularInstruments: ['RBI Sovereign Gold Bonds (SGB)', 'Nippon India Gold ETF'],
        },
        {
          name: 'Liquid Emergency Cash Fund',
          percentage: 10,
          monthlyAmount: Math.round(investableMonthly * 0.10),
          category: 'Liquid Reserves',
          color: '#06b6d4',
          description: 'Instant T+1 liquidity for sudden healthcare or livelihood disruptions.',
          popularInstruments: ['Quantum Liquid Fund', 'Sweep-In Savings Accounts'],
        },
      ];
    } else if (riskTolerance === 'Moderate') {
      return [
        {
          name: 'Flexi-Cap & Nifty 50 Index SIPs',
          percentage: 55,
          monthlyAmount: Math.round(investableMonthly * 0.55),
          category: 'Equity',
          color: '#10b981',
          description: 'Dynamic allocation across large and mid-caps for wealth creation over 3-7 years.',
          popularInstruments: ['Parag Parikh Flexi Cap Fund', 'HDFC Nifty 50 Index Fund', 'Mirae Asset Large Cap'],
        },
        {
          name: 'PPF & NPS / Debt Instruments',
          percentage: 25,
          monthlyAmount: Math.round(investableMonthly * 0.25),
          category: 'Debt & Fixed Income',
          color: '#3b82f6',
          description: 'Guaranteed compounding + Section 80CCD(1B) additional tax deduction via NPS.',
          popularInstruments: ['National Pension System (NPS Tier 1)', 'Public Provident Fund', 'Short Term Debt Funds'],
        },
        {
          name: 'Gold ETFs / SGB',
          percentage: 10,
          monthlyAmount: Math.round(investableMonthly * 0.10),
          category: 'Gold & Commodities',
          color: '#f59e0b',
          description: 'Sovereign Gold allocation for portfolio balance and currency hedge.',
          popularInstruments: ['SGB Tranches', 'Kotak Gold ETF'],
        },
        {
          name: 'Liquid Emergency Reserve',
          percentage: 10,
          monthlyAmount: Math.round(investableMonthly * 0.10),
          category: 'Liquid Reserves',
          color: '#06b6d4',
          description: 'High-yield liquid parking.',
          popularInstruments: ['ICICI Pru Liquid Fund', 'High-Interest Bank FDs'],
        },
      ];
    } else {
      // Aggressive
      return [
        {
          name: 'Equity Diversified (Mid & Small Cap + Sectoral)',
          percentage: 70,
          monthlyAmount: Math.round(investableMonthly * 0.70),
          category: 'Equity',
          color: '#10b981',
          description: 'High-alpha long-term wealth compounding with 13-16% historical expected CAGR.',
          popularInstruments: ['Nippon India Small Cap', 'Quant Flexi Cap', 'Tata Digital India / Tech ETF', 'Nifty Next 50'],
        },
        {
          name: 'Fixed Income & Corporate Debt',
          percentage: 15,
          monthlyAmount: Math.round(investableMonthly * 0.15),
          category: 'Debt & Fixed Income',
          color: '#3b82f6',
          description: 'Foundation stability buffer to rebalance during market dips.',
          popularInstruments: ['Corporate Bond Funds', 'PPF'],
        },
        {
          name: 'Gold & Hedge Asset',
          percentage: 10,
          monthlyAmount: Math.round(investableMonthly * 0.10),
          category: 'Gold & Commodities',
          color: '#f59e0b',
          description: 'Tactical hedge against global macroeconomic swings.',
          popularInstruments: ['Gold BeES', 'Sovereign Gold Bonds'],
        },
        {
          name: 'Liquid Reserves',
          percentage: 5,
          monthlyAmount: Math.round(investableMonthly * 0.05),
          category: 'Liquid Reserves',
          color: '#06b6d4',
          description: 'Cash ready for opportunistic dip buying.',
          popularInstruments: ['Ultra Short Duration Fund'],
        },
      ];
    }
  }, [riskTolerance, investableMonthly]);

  // Chart configuration
  const doughnutData = {
    labels: assetAllocation.map(a => a.name.split('(')[0]),
    datasets: [
      {
        data: assetAllocation.map(a => a.percentage),
        backgroundColor: assetAllocation.map(a => a.color),
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  // SIP Future Value Projections Calculator
  const sipProjections = useMemo(() => {
    const p = investableMonthly;
    const returnRate = riskTolerance === 'Aggressive' ? 0.14 : riskTolerance === 'Moderate' ? 0.12 : 0.085;
    const monthlyRate = returnRate / 12;

    const computeSIP = (years: number) => {
      const months = years * 12;
      const totalInvested = p * months;
      if (monthlyRate === 0) return { invested: totalInvested, value: totalInvested, gain: 0 };
      const futureValue = Math.round(p * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate));
      const gain = futureValue - totalInvested;
      return { invested: totalInvested, value: futureValue, gain };
    };

    return {
      ratePercent: Math.round(returnRate * 100),
      year3: computeSIP(3),
      year5: computeSIP(5),
      year10: computeSIP(10),
    };
  }, [investableMonthly, riskTolerance]);

  // Trigger Gemini AI custom strategy
  const handleGenerateAiStrategy = async () => {
    try {
      setLoadingAi(true);
      setAiError(null);

      const response = await fetch('/api/ai/investment-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          income: metrics.monthlyIncome,
          expenses: metrics.monthlyExpense,
          savings: metrics.totalBalance,
          riskTolerance,
          horizon,
          goals: goals.map(g => ({ title: g.title, target: g.targetAmount, current: g.currentAmount })),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate investment recommendations');
      }

      const data = await response.json();
      setAiInsights(data.insights);
    } catch (err: any) {
      setAiError(err?.message || 'Error generating AI strategy. Please check network.');
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Investment Recommendations & Asset Allocation
          </h2>
          <p className="text-xs text-slate-500">
            Portfolio allocation across Mutual Funds, SIPs, PPF, FDs, and Gold
          </p>
        </div>
      </div>

      {/* Control Filters: Risk Appetite & Monthly Capital */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Monthly Surplus Input */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Monthly Investable Capital (₹)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500 font-mono font-bold">
                ₹
              </span>
              <input
                type="number"
                min="500"
                step="500"
                value={customSurplus}
                onChange={(e) => setCustomSurplus(e.target.value)}
                placeholder="20000"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 font-mono text-xs font-bold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-hidden"
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Auto-synced from your current monthly savings: {formatINR(metrics.netSavings)}
            </p>
          </div>

          {/* Risk Profile Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Risk Profile & Tolerance
            </label>
            <div className="grid grid-cols-3 gap-1">
              {(['Conservative', 'Moderate', 'Aggressive'] as RiskAppetite[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRiskTolerance(r)}
                  className={`rounded-xl py-2 text-xs font-bold transition ${
                    riskTolerance === r
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Horizon Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Target Investment Horizon
            </label>
            <select
              value={horizon}
              onChange={(e) => setHorizon(e.target.value as InvestmentHorizon)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-hidden"
            >
              <option value="Short-term (< 1 year)">Short-term (&lt; 1 year)</option>
              <option value="Medium-term (1-3 years)">Medium-term (1-3 years)</option>
              <option value="Long-term (3+ years)">Long-term (3+ years)</option>
              <option value="Retirement (10+ years)">Retirement (10+ years)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Allocation View: Donut Chart on Left, Instrument Cards on Right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Doughnut Chart (4 cols) */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">
            Asset Class Allocation
          </h3>
          <p className="text-xs text-slate-500">
            {riskTolerance} Risk Strategy
          </p>

          <div className="mt-4 flex items-center justify-center h-56">
            <Doughnut
              data={doughnutData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } },
                  tooltip: {
                    callbacks: {
                      label: (ctx) => ` ${ctx.label}: ${ctx.parsed}%`
                    }
                  }
                },
                cutout: '65%',
              }}
            />
          </div>

          <div className="mt-4 border-t border-slate-100 pt-3 text-center">
            <span className="text-xs text-slate-500">Monthly Portfolio Budget:</span>
            <div className="font-mono text-lg font-bold text-emerald-600">
              {formatINR(investableMonthly)}/month
            </div>
          </div>
        </div>

        {/* Instrument Breakdown List (8 cols) */}
        <div className="lg:col-span-8 space-y-3">
          {assetAllocation.map((item) => (
            <div
              key={item.name}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-indigo-400/40"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <h4 className="text-xs font-bold text-slate-900">
                    {item.name}
                  </h4>
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.2 text-[10px] font-bold text-slate-600">
                    {item.percentage}%
                  </span>
                </div>

                <div className="font-mono text-sm font-bold text-slate-900">
                  {formatINR(item.monthlyAmount)} <span className="text-[11px] font-normal text-slate-400">/ mo</span>
                </div>
              </div>

              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                {item.description}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-semibold uppercase text-slate-400">Top Picks:</span>
                {item.popularInstruments.map((inst) => (
                  <span
                    key={inst}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700"
                  >
                    {inst}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SIP Compounding Projections Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-emerald-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                SIP Compounding Projections (at {sipProjections.ratePercent}% Expected CAGR)
              </h3>
              <p className="text-xs text-slate-500">
                Power of monthly discipline with ₹{formatINR(investableMonthly)}/mo SIP
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* 3 Years */}
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <span className="text-xs font-semibold text-slate-500">In 3 Years</span>
            <div className="mt-1 font-mono text-xl font-bold text-slate-900">
              {formatINR(sipProjections.year3.value)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              Invested: {formatINR(sipProjections.year3.invested)} • Gain: +{formatINR(sipProjections.year3.gain)}
            </div>
          </div>

          {/* 5 Years */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
            <span className="text-xs font-semibold text-emerald-700">In 5 Years</span>
            <div className="mt-1 font-mono text-xl font-bold text-emerald-700">
              {formatINR(sipProjections.year5.value)}
            </div>
            <div className="mt-1 text-[11px] text-emerald-600">
              Invested: {formatINR(sipProjections.year5.invested)} • Gain: +{formatINR(sipProjections.year5.gain)}
            </div>
          </div>

          {/* 10 Years */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
            <span className="text-xs font-semibold text-indigo-700">In 10 Years (Wealth Multiplier)</span>
            <div className="mt-1 font-mono text-xl font-bold text-indigo-700">
              {formatINR(sipProjections.year10.value)}
            </div>
            <div className="mt-1 text-[11px] text-indigo-600">
              Invested: {formatINR(sipProjections.year10.invested)} • Gain: +{formatINR(sipProjections.year10.gain)}
            </div>
          </div>
        </div>
      </div>

      {/* Gemini AI Custom Generated Report Section */}
      {aiInsights && (
        <div className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-md">
          <div className="flex items-center gap-2 text-indigo-600 mb-3">
            <Sparkles className="h-5 w-5" />
            <h3 className="text-sm font-bold">
              Gemini AI Wealth Strategy Blueprint
            </h3>
          </div>
          <div className="prose prose-sm max-w-none text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
            {aiInsights}
          </div>
        </div>
      )}

      {aiError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
          {aiError}
        </div>
      )}
    </div>
  );
};
