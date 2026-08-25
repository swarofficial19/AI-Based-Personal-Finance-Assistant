import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Calendar, 
  CreditCard, 
  TrendingUp, 
  TrendingDown, 
  Search, 
  Filter,
  CheckCircle2,
  PieChart as PieIcon
} from 'lucide-react';
import { Doughnut, Bar } from 'react-chartjs-2';
import '../../utils/chartConfig';
import { useFinance } from '../../context/FinanceContext';
import { useAuth } from '../../context/AuthContext';
import { Transaction, TransactionType, PaymentMethod } from '../../types';
import { formatINR, formatDate, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../utils/formatters';

interface TrackerTabProps {
  onOpenAddModal: () => void;
  onEditTransaction: (tx: Transaction) => void;
}

export const TrackerTab: React.FC<TrackerTabProps> = ({
  onOpenAddModal,
  onEditTransaction,
}) => {
  const { userProfile } = useAuth();
  const { transactions, deleteTransaction, metrics } = useFinance();
  
  // Month selector filter
  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(today.getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(today.getFullYear());

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Filter transactions for selected month/year
  const filteredTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
  });

  const monthIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthExpense = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthSurplus = monthIncome - monthExpense;

  // Category breakdown for selected month
  const categorySplit: Record<string, number> = {};
  filteredTransactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      categorySplit[t.category] = (categorySplit[t.category] || 0) + t.amount;
    });

  const chartLabels = Object.keys(categorySplit);
  const chartData = Object.values(categorySplit);

  const doughnutData = {
    labels: chartLabels.length > 0 ? chartLabels : ['No Expenses'],
    datasets: [
      {
        data: chartData.length > 0 ? chartData : [1],
        backgroundColor: [
          '#10b981', '#f59e0b', '#6366f1', '#ec4899', '#06b6d4', 
          '#8b5cf6', '#ef4444', '#14b8a6', '#f97316', '#3b82f6'
        ],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Header with Month Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Income & Expense Tracker
          </h2>
          <p className="text-xs text-slate-500">
            Log, categorize, and balance daily cashflow in Indian Rupees (₹)
          </p>
        </div>

        {/* Month Selector dropdown */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs focus:border-emerald-500 focus:outline-hidden"
          >
            {months.map((m, idx) => (
              <option key={m} value={idx}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs focus:border-emerald-500 focus:outline-hidden"
          >
            {[2024, 2025, 2026, 2027].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Selected Month Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Income ({months[selectedMonth]})</span>
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-100 text-emerald-700">
              <ArrowDownLeft className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2 font-mono text-xl font-bold text-emerald-600">
            {formatINR(monthIncome)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Expenses ({months[selectedMonth]})</span>
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-rose-100 text-rose-700">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2 font-mono text-xl font-bold text-rose-600">
            {formatINR(monthExpense)}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Net Monthly Surplus</span>
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-teal-100 text-teal-700">
              <TrendingUp className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className={`mt-2 font-mono text-xl font-bold ${monthSurplus >= 0 ? 'text-teal-600' : 'text-rose-600'}`}>
            {formatINR(monthSurplus)}
          </div>
        </div>
      </div>

      {/* Grid: Ledger Table on Left, Month Doughnut on Right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Ledger Table (2 cols) */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {months[selectedMonth]} {selectedYear} Transactions
              </h3>
              <p className="text-xs text-slate-500">
                {filteredTransactions.length} records recorded
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Title & Category</th>
                  <th className="py-2.5 px-3">Method</th>
                  <th className="py-2.5 px-3 text-right">Amount (₹)</th>
                  <th className="py-2.5 px-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      No records for {months[selectedMonth]} {selectedYear}. Use the form above to add some!
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="transition hover:bg-slate-50/50">
                      <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                        {formatDate(tx.date)}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900">{tx.title}</div>
                        <div className="text-[11px] text-slate-500">{tx.category}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                          {tx.paymentMethod || 'UPI'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold whitespace-nowrap">
                        <span className={tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}>
                          {tx.type === 'income' ? '+' : '-'} {formatINR(tx.amount)}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => onEditTransaction(tx)}
                            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            title="Edit"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => deleteTransaction(tx.id)}
                            className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Category Breakdown for Selected Month */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-slate-900">
              Category Distribution
            </h3>
            <PieIcon className="h-4 w-4 text-slate-400" />
          </div>
          <p className="text-xs text-slate-500">
            {months[selectedMonth]} Outflow
          </p>

          <div className="mt-4 flex items-center justify-center h-52">
            <Doughnut
              data={doughnutData}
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
                cutout: '65%',
              }}
            />
          </div>

          <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
            {Object.entries(categorySplit).slice(0, 4).map(([cat, amt]) => (
              <div key={cat} className="flex justify-between items-center">
                <span className="text-slate-600">{cat}</span>
                <span className="font-mono font-bold text-slate-900">{formatINR(amt)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
