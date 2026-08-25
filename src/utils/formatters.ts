import { Transaction, SavingsGoal } from '../types';

export const EXPENSE_CATEGORIES = [
  { id: 'Food & Dining', name: 'Food & Dining', icon: 'Utensils', color: '#f97316', budgetType: 'needs' },
  { id: 'Groceries', name: 'Groceries', icon: 'ShoppingBag', color: '#10b981', budgetType: 'needs' },
  { id: 'Rent & Housing', name: 'Rent & Housing', icon: 'Home', color: '#6366f1', budgetType: 'needs' },
  { id: 'Utilities & Bills', name: 'Utilities & Bills', icon: 'Zap', color: '#eab308', budgetType: 'needs' },
  { id: 'Transportation', name: 'Transportation & Fuel', icon: 'Car', color: '#06b6d4', budgetType: 'needs' },
  { id: 'Shopping & Clothes', name: 'Shopping & Lifestyle', icon: 'Tag', color: '#ec4899', budgetType: 'wants' },
  { id: 'Entertainment & OTT', name: 'Entertainment & OTT', icon: 'Film', color: '#8b5cf6', budgetType: 'wants' },
  { id: 'Health & Medical', name: 'Health & Medical', icon: 'HeartPulse', color: '#ef4444', budgetType: 'needs' },
  { id: 'Education & Courses', name: 'Education & Courses', icon: 'GraduationCap', color: '#3b82f6', budgetType: 'needs' },
  { id: 'EMI & Loans', name: 'EMI & Debt Repayment', icon: 'CreditCard', color: '#dc2626', budgetType: 'needs' },
  { id: 'Investments & SIP', name: 'Investments / SIP', icon: 'TrendingUp', color: '#16a34a', budgetType: 'savings' },
  { id: 'Travel & Vacations', name: 'Travel & Vacations', icon: 'Plane', color: '#14b8a6', budgetType: 'wants' },
  { id: 'Miscellaneous', name: 'Miscellaneous', icon: 'MoreHorizontal', color: '#64748b', budgetType: 'wants' },
] as const;

export const INCOME_CATEGORIES = [
  { id: 'Salary', name: 'Monthly Salary', icon: 'Briefcase', color: '#16a34a' },
  { id: 'Freelance', name: 'Freelancing / Gig Work', icon: 'Laptop', color: '#0d9488' },
  { id: 'Business', name: 'Business Profits', icon: 'Building2', color: '#2563eb' },
  { id: 'Investments', name: 'Dividends & Interest', icon: 'TrendingUp', color: '#7c3aed' },
  { id: 'Rental Income', name: 'Rental Income', icon: 'Home', color: '#d97706' },
  { id: 'Cashback & Rewards', name: 'Cashback & Rewards', icon: 'Gift', color: '#ea580c' },
  { id: 'Other Income', name: 'Other Income', icon: 'PlusCircle', color: '#475569' },
] as const;

export function formatINR(amount: number): string {
  if (isNaN(amount)) return '₹0';
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(absAmount);

  return isNegative ? `-${formatted}` : formatted;
}

export function formatCompactINR(amount: number): string {
  if (isNaN(amount) || amount === 0) return '₹0';
  const isNegative = amount < 0;
  const abs = Math.abs(amount);

  let formatted = '';
  if (abs >= 10000000) {
    formatted = `₹${(abs / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
  } else if (abs >= 100000) {
    formatted = `₹${(abs / 100000).toFixed(2).replace(/\.00$/, '')} L`;
  } else if (abs >= 1000) {
    formatted = `₹${(abs / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  } else {
    formatted = `₹${abs}`;
  }

  return isNegative ? `-${formatted}` : formatted;
}

export function formatDate(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 3600 * 24));

  if (diffInDays === 0) return 'Today';
  if (diffInDays === 1) return 'Yesterday';
  if (diffInDays < 7) return `${diffInDays} days ago`;
  return formatDate(dateString);
}

export function exportToCSV(transactions: Transaction[], filename = 'arthik_transactions.csv') {
  const headers = ['ID', 'Date', 'Type', 'Title', 'Category', 'Amount (INR)', 'Payment Method', 'Description'];
  const rows = transactions.map(t => [
    `"${t.id}"`,
    `"${t.date}"`,
    `"${t.type}"`,
    `"${(t.title || '').replace(/"/g, '""')}"`,
    `"${t.category}"`,
    t.amount,
    `"${t.paymentMethod || 'UPI'}"`,
    `"${(t.description || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToJSON(data: { transactions: Transaction[]; goals: SavingsGoal[]; user: any }, filename = 'arthik_finance_backup.json') {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', filename);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
