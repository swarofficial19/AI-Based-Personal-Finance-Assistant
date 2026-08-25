import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Target, 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Sparkles, 
  Bot, 
  LineChart, 
  ShieldAlert,
  Calendar,
  ChevronRight,
  PieChart as PieIcon,
  CreditCard
} from 'lucide-react';
import { Doughnut, Bar } from 'react-chartjs-2';
import '../../utils/chartConfig';
import { useFinance } from '../../context/FinanceContext';
import { useAuth } from '../../context/AuthContext';
import { formatINR, formatCompactINR, formatDate, getRelativeTime, EXPENSE_CATEGORIES } from '../../utils/formatters';
import { TabType, Transaction } from '../../types';

interface DashboardTabProps {
  onNavigate: (tab: TabType) => void;
  onOpenAddModal: () => void;
  onEditTransaction: (tx: Transaction) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  onNavigate,
  onOpenAddModal,
  onEditTransaction,
}) => {
  const { userProfile } = useAuth();
  const { metrics, transactions, goals, deleteTransaction } = useFinance();

  // Current month transactions
  const now = new Date();
  const currentMonthName = now.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
  const recentTransactions = transactions.slice(0, 6);

  // Group current month expenses by category for Doughnut chart
  const currentMonthExpenses = transactions.filter(t => {
    const d = new Date(t.date);
    return t.type === 'expense' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const categoryMap: Record<string, number> = {};
  currentMonthExpenses.forEach(t => {
    categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
  });

  const doughnutLabels = Object.keys(categoryMap).slice(0, 5);
  const doughnutData = doughnutLabels.map(k => categoryMap[k]);
  
  // Assign distinct aesthetic colors
  const chartColors = [
    '#10b981', '#6366f1', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6', '#ef4444'
  ];

  const doughnutConfig = {
    labels: doughnutLabels.length > 0 ? doughnutLabels : ['No Expenses Yet'],
    datasets: [
      {
        data: doughnutData.length > 0 ? doughnutData : [1],
        backgroundColor: doughnutData.length > 0 ? chartColors.slice(0, doughnutLabels.length) : ['#e2e8f0'],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  // Monthly Cashflow Bar Comparison
  const barConfig = {
    labels: ['This Month Cash Flow'],
    datasets: [
      {
        label: 'Income (₹)',
        data: [metrics.monthlyIncome],
        backgroundColor: '#16a34a',
        borderRadius: 8,
      },
      {
        label: 'Expenses (₹)',
        data: [metrics.monthlyExpense],
        backgroundColor: '#dc2626',
        borderRadius: 8,
      },
      {
        label: 'Net Savings (₹)',
        data: [Math.max(0, metrics.netSavings)],
        backgroundColor: '#0d9488',
        borderRadius: 8,
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Top Greeting Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 text-white shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Personal Wealth Portal
            </span>
            <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] text-slate-300">
              {currentMonthName}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Hello, {userProfile?.displayName || 'Finance Explorer'}!
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            {metrics.savingsRate >= 20
              ? `You have a healthy ${metrics.savingsRate}% savings rate this month! Keep compounding.`
              : `Your savings rate is ${metrics.savingsRate}%. Check AI insights to optimize spending.`}
          </p>
        </div>
      </div>

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Net Balance Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Net Balance
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div className={`mt-3 font-mono text-2xl font-extrabold tracking-tight ${metrics.totalBalance >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
            {formatINR(metrics.totalBalance)}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="text-[11px]">Cumulative savings ledger</span>
          </div>
        </div>

        {/* Monthly Income Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Monthly Income
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <ArrowDownLeft className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-mono text-2xl font-extrabold tracking-tight text-emerald-600">
            {formatINR(metrics.monthlyIncome)}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700">
            <TrendingUp className="h-3.5 w-3.5" />
            <span className="text-[11px]">{currentMonthName} Earnings</span>
          </div>
        </div>

        {/* Monthly Expenses Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Monthly Expenses
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-mono text-2xl font-extrabold tracking-tight text-rose-600">
            {formatINR(metrics.monthlyExpense)}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-rose-700">
            <TrendingDown className="h-3.5 w-3.5" />
            <span className="text-[11px]">Net Surplus: {formatINR(metrics.netSavings)}</span>
          </div>
        </div>

        {/* Active Goals Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active Goals
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
              <Target className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-mono text-2xl font-extrabold tracking-tight text-slate-900">
            {goals.length} <span className="text-sm font-medium text-slate-500">Goals</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px]">Saved: {formatCompactINR(metrics.totalGoalsSaved)}</span>
            <span className="text-[11px] font-bold text-indigo-600">
              {metrics.totalGoalsTarget > 0 ? Math.round((metrics.totalGoalsSaved / metrics.totalGoalsTarget) * 100) : 0}%
            </span>
          </div>
        </div>
      </div>

      {/* Charts & Visual Analytics Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 Cols: Cashflow Comparison & 50/30/20 Rule */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Monthly Cash Flow Breakdown
                </h3>
                <p className="text-xs text-slate-500">
                  Income vs Expenses vs Retained Net Savings
                </p>
              </div>
              <button
                onClick={() => onNavigate('analytics')}
                className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
              >
                <span>Deep Trends</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-6 h-60 w-full">
              <Bar 
                data={barConfig} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'bottom' },
                    tooltip: {
                      callbacks: {
                        label: (ctx) => ` ${ctx.dataset.label}: ${formatINR(ctx.parsed.y)}`
                      }
                    }
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: {
                        callback: (v) => formatCompactINR(Number(v))
                      }
                    }
                  }
                }} 
              />
            </div>
          </div>

          {/* 50/30/20 Rule Health Gauge */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="mb-3">
              <h3 className="text-sm font-bold text-slate-900">
                50 / 30 / 20 Budget Health Matrix
              </h3>
              <p className="text-xs text-slate-500">
                Ideal benchmark: 50% Needs, 30% Wants, 20% Savings
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="rounded-xl bg-slate-50 p-3 text-center">
                <span className="text-[11px] font-medium text-slate-500">Needs (Target 50%)</span>
                <div className="font-mono text-base font-bold text-slate-900">
                  {metrics.needsPercent}%
                </div>
                <div className="mt-1 h-1.5 w-full rounded-full bg-slate-200">
                  <div 
                    className={`h-full rounded-full ${metrics.needsPercent <= 50 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                    style={{ width: `${Math.min(100, metrics.needsPercent)}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-3 text-center">
                <span className="text-[11px] font-medium text-slate-500">Wants (Target 30%)</span>
                <div className="font-mono text-base font-bold text-slate-900">
                  {metrics.wantsPercent}%
                </div>
                <div className="mt-1 h-1.5 w-full rounded-full bg-slate-200">
                  <div 
                    className={`h-full rounded-full ${metrics.wantsPercent <= 30 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                    style={{ width: `${Math.min(100, metrics.wantsPercent)}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-3 text-center">
                <span className="text-[11px] font-medium text-slate-500">Savings (Target 20%)</span>
                <div className="font-mono text-base font-bold text-emerald-600">
                  {metrics.savingsPercent}%
                </div>
                <div className="mt-1 h-1.5 w-full rounded-full bg-slate-200">
                  <div 
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${Math.min(100, metrics.savingsPercent)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Category Breakdown Doughnut */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Top Spending Sectors
              </h3>
              <PieIcon className="h-4 w-4 text-slate-400" />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Current month expense split
            </p>

            <div className="mt-4 flex items-center justify-center h-52">
              <Doughnut
                data={doughnutConfig}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } },
                    tooltip: {
                      callbacks: {
                        label: (ctx) => ` ${ctx.label}: ${formatINR(Number(ctx.parsed))}`
                      }
                    }
                  },
                  cutout: '68%',
                }}
              />
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Highest Outflow:</span>
                <span className="font-semibold text-slate-900">{metrics.topSpendingCategory}</span>
              </div>
            </div>
          </div>

          {/* Quick AI Action Card */}
          <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-teal-50/40 p-5">
            <div className="flex items-center gap-2 text-indigo-700">
              <Sparkles className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Gemini Wealth Nudge</span>
            </div>
            <p className="mt-2 text-xs text-slate-700 leading-relaxed">
              With a monthly surplus of <strong>{formatINR(metrics.netSavings)}</strong>, allocating <strong>{formatINR(Math.round(metrics.netSavings * 0.6))}</strong> into equity SIPs could build substantial wealth over 5 years.
            </p>
            <button
              onClick={() => onNavigate('investments')}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-700 active:scale-95"
            >
              <span>View AI Asset Strategy</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activity Ledger Widget */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Recent Transactions
            </h3>
            <p className="text-xs text-slate-500">
              Latest financial records synchronized with Firestore
            </p>
          </div>
          <button
            onClick={() => onNavigate('tracker')}
            className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
          >
            <span>View Full Ledger</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {recentTransactions.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No transactions recorded yet. Click "Log Transaction" to start!
            </div>
          ) : (
            recentTransactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between py-3 transition hover:bg-slate-50/50 rounded-lg px-2"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      tx.type === 'income'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {tx.type === 'income' ? (
                      <ArrowDownLeft className="h-4 w-4" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      {tx.title}
                    </h4>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <span>{tx.category}</span>
                      <span>•</span>
                      <span>{getRelativeTime(tx.date)}</span>
                      {tx.paymentMethod && (
                        <>
                          <span>•</span>
                          <span className="rounded-md bg-slate-100 px-1 py-0.2 text-[10px]">
                            {tx.paymentMethod}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    className={`font-mono text-xs font-bold ${
                      tx.type === 'income'
                        ? 'text-emerald-600'
                        : 'text-rose-600'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'} {formatINR(tx.amount)}
                  </div>
                  <button
                    onClick={() => onEditTransaction(tx)}
                    className="text-[11px] font-medium text-slate-400 hover:text-slate-700"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
