import React, { useState, useMemo } from 'react';
import { 
  LineChart as LineChartIcon, 
  Search, 
  Filter, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Calendar, 
  RefreshCw, 
  TrendingUp, 
  Trash2, 
  Edit3,
  SlidersHorizontal,
  FileDown
} from 'lucide-react';
import { Line, Bar } from 'react-chartjs-2';
import '../../utils/chartConfig';
import { useFinance } from '../../context/FinanceContext';
import { useAuth } from '../../context/AuthContext';
import { Transaction, TransactionType, PaymentMethod } from '../../types';
import { formatINR, formatCompactINR, formatDate, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../utils/formatters';
import { exportAnalyticsPDF } from '../../utils/pdfExport';

interface AnalyticsTabProps {
  onEditTransaction: (tx: Transaction) => void;
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({ onEditTransaction }) => {
  const { transactions, deleteTransaction } = useFinance();
  const { userProfile } = useAuth();

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'income' | 'expense'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedMethod, setSelectedMethod] = useState<string>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'>('date-desc');

  // Filter and sort transactions
  const filteredList = useMemo(() => {
    return transactions.filter(t => {
      // Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = t.title.toLowerCase().includes(q);
        const matchCat = t.category.toLowerCase().includes(q);
        const matchDesc = (t.description || '').toLowerCase().includes(q);
        if (!matchTitle && !matchCat && !matchDesc) return false;
      }

      // Type match
      if (selectedType !== 'all' && t.type !== selectedType) return false;

      // Category match
      if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;

      // Payment method match
      if (selectedMethod !== 'all' && (t.paymentMethod || 'UPI') !== selectedMethod) return false;

      // Date range match
      if (startDate && t.date < startDate) return false;
      if (endDate && t.date > endDate) return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === 'date-desc') return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === 'date-asc') return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sortBy === 'amount-desc') return b.amount - a.amount;
      if (sortBy === 'amount-asc') return a.amount - b.amount;
      return 0;
    });
  }, [transactions, searchQuery, selectedType, selectedCategory, selectedMethod, startDate, endDate, sortBy]);

  // Aggregate metrics for filtered data
  const filteredIncome = filteredList.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const filteredExpense = filteredList.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const filteredNet = filteredIncome - filteredExpense;

  // 6-Month historical cash flow aggregation
  const historicalTrends = useMemo(() => {
    const monthsMap: Record<string, { income: number; expense: number }> = {};
    const now = new Date();

    // Prepare last 6 calendar months
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toLocaleString('en-IN', { month: 'short', year: '2-digit' });
      monthsMap[key] = { income: 0, expense: 0 };
    }

    transactions.forEach(t => {
      const d = new Date(t.date);
      const key = d.toLocaleString('en-IN', { month: 'short', year: '2-digit' });
      if (monthsMap[key]) {
        if (t.type === 'income') {
          monthsMap[key].income += t.amount;
        } else {
          monthsMap[key].expense += t.amount;
        }
      }
    });

    const labels = Object.keys(monthsMap);
    const incomeData = labels.map(k => monthsMap[k].income);
    const expenseData = labels.map(k => monthsMap[k].expense);

    return { labels, incomeData, expenseData };
  }, [transactions]);

  const trendChartConfig = {
    labels: historicalTrends.labels,
    datasets: [
      {
        label: 'Income (₹)',
        data: historicalTrends.incomeData,
        borderColor: '#16a34a',
        backgroundColor: 'rgba(22, 163, 74, 0.12)',
        tension: 0.35,
        fill: true,
      },
      {
        label: 'Expenses (₹)',
        data: historicalTrends.expenseData,
        borderColor: '#dc2626',
        backgroundColor: 'rgba(220, 38, 38, 0.08)',
        tension: 0.35,
        fill: true,
      },
    ],
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedType('all');
    setSelectedCategory('all');
    setSelectedMethod('all');
    setStartDate('');
    setEndDate('');
    setSortBy('date-desc');
  };

  const handleExportPDF = () => {
    exportAnalyticsPDF(
      filteredList,
      {
        searchQuery: searchQuery.trim() || undefined,
        type: selectedType !== 'all' ? selectedType : undefined,
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        paymentMethod: selectedMethod !== 'all' ? selectedMethod : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        sortBy,
      },
      {
        income: filteredIncome,
        expense: filteredExpense,
        net: filteredNet,
      },
      userProfile?.displayName || 'FinTracker User'
    );
  };

  const allCategories = [...new Set([...INCOME_CATEGORIES.map(c => c.id), ...EXPENSE_CATEGORIES.map(c => c.id)])];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Past Analytics & Historical Ledger
          </h2>
          <p className="text-xs text-slate-500">
            Multi-filter transaction ledger with 6-month historical spending curves
          </p>
        </div>

        <button
          id="export-analytics-pdf-btn"
          onClick={handleExportPDF}
          className="flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-slate-900 active:scale-95"
          title="Download PDF Report of Filtered Transactions"
        >
          <FileDown className="h-4 w-4 text-emerald-600" />
          <span>Export PDF Report</span>
        </button>
      </div>

      {/* 6-Month Trend Curve */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              6-Month Income vs Spending Trend
            </h3>
            <p className="text-xs text-slate-500">
              Longitudinal tracking of earnings velocity and expenditure swings
            </p>
          </div>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
            INR (₹)
          </span>
        </div>

        <div className="h-64 w-full">
          <Line
            data={trendChartConfig}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { position: 'bottom' },
                tooltip: {
                  callbacks: {
                    label: (ctx) => ` ${ctx.dataset.label}: ${formatINR(Number(ctx.parsed.y))}`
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

      {/* Filter Toolbar Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-500" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Filter & Search Ledger
            </h4>
          </div>
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-emerald-600"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Reset Filters</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Keyword Search */}
          <div className="lg:col-span-2 relative">
            <Search className="absolute inset-y-0 left-0 my-auto ml-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search merchant, title..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-hidden"
            />
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as any)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-hidden"
            >
              <option value="all">All Types</option>
              <option value="income">Income Only (+)</option>
              <option value="expense">Expense Only (-)</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-hidden"
            >
              <option value="all">All Categories</option>
              {allCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Payment Method */}
          <div>
            <select
              value={selectedMethod}
              onChange={(e) => setSelectedMethod(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-hidden"
            >
              <option value="all">All Payment Modes</option>
              <option value="UPI">UPI (GPay / PhonePe)</option>
              <option value="Credit Card">Credit Card</option>
              <option value="Debit Card">Debit Card</option>
              <option value="Net Banking">Net Banking</option>
              <option value="Cash">Cash</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-hidden"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Highest Amount</option>
              <option value="amount-asc">Lowest Amount</option>
            </select>
          </div>
        </div>

        {/* Filter Results Summary Banner */}
        <div className="mt-4 flex flex-wrap items-center justify-between border-t border-slate-100 pt-3 text-xs">
          <span className="text-slate-500">
            Showing <strong>{filteredList.length}</strong> matching transaction records
          </span>
          <div className="flex items-center gap-4">
            <span className="text-emerald-600 font-mono">
              In: {formatINR(filteredIncome)}
            </span>
            <span className="text-rose-600 font-mono">
              Out: {formatINR(filteredExpense)}
            </span>
            <span className="font-bold text-slate-900 font-mono">
              Net: {formatINR(filteredNet)}
            </span>
          </div>
        </div>
      </div>

      {/* Filtered Records Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Transaction</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Payment Mode</th>
                <th className="py-3 px-3 text-right">Amount (₹)</th>
                <th className="py-3 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No transactions match your current search criteria.
                  </td>
                </tr>
              ) : (
                filteredList.map((tx) => (
                  <tr key={tx.id} className="transition hover:bg-slate-50/50">
                    <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                      {formatDate(tx.date)}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{tx.title}</div>
                      {tx.description && (
                        <div className="text-[11px] text-slate-400 truncate max-w-xs">{tx.description}</div>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {tx.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-500">
                      {tx.paymentMethod || 'UPI'}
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
    </div>
  );
};
