export type TabType = 
  | 'dashboard'
  | 'tracker'
  | 'analytics'
  | 'goals'
  | 'investments'
  | 'chatbot'
  | 'settings';

export type TransactionType = 'income' | 'expense';

export type PaymentMethod = 
  | 'UPI' 
  | 'Credit Card' 
  | 'Debit Card' 
  | 'Net Banking' 
  | 'Cash' 
  | 'Other';

export interface Transaction {
  id: string;
  userId: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // YYYY-MM-DD
  description?: string;
  paymentMethod?: PaymentMethod;
  createdAt: string;
  updatedAt?: string;
}

export interface SavingsGoal {
  id: string;
  userId: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // YYYY-MM-DD
  category: string;
  icon?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  appPin?: string | null;
  isPinLocked?: boolean;
  theme?: 'light' | 'dark';
  createdAt?: string;
  monthlySalary?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: string;
}

export type RiskAppetite = 'Conservative' | 'Moderate' | 'Aggressive';

export type InvestmentHorizon = 'Short-term (< 1 year)' | 'Medium-term (1-3 years)' | 'Long-term (3+ years)' | 'Retirement (10+ years)';

export interface AssetAllocationItem {
  name: string;
  percentage: number;
  monthlyAmount: number;
  category: 'Equity' | 'Debt & Fixed Income' | 'Gold & Commodities' | 'Liquid Reserves';
  color: string;
  description: string;
  popularInstruments: string[];
}

export interface FinancialHealthMetrics {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  netSavings: number;
  savingsRate: number; // in percentage
  needsPercent: number;
  wantsPercent: number;
  savingsPercent: number;
  healthScore: number; // 0 to 100
  topSpendingCategory: string;
  totalGoalsTarget: number;
  totalGoalsSaved: number;
}

export interface TransactionFilters {
  searchQuery: string;
  type: 'all' | 'income' | 'expense';
  category: string;
  paymentMethod: string;
  startDate: string;
  endDate: string;
  sortBy: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';
}
