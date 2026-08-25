import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  db 
} from '../firebase';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  doc, 
  updateDoc, 
  query, 
  orderBy, 
  writeBatch, 
  getDocs 
} from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { Transaction, SavingsGoal, FinancialHealthMetrics } from '../types';
import { EXPENSE_CATEGORIES } from '../utils/formatters';

interface FinanceContextType {
  transactions: Transaction[];
  goals: SavingsGoal[];
  loading: boolean;
  metrics: FinancialHealthMetrics;
  addTransaction: (tx: Omit<Transaction, 'id' | 'userId' | 'createdAt'>) => Promise<string>;
  updateTransaction: (id: string, tx: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addGoal: (goal: Omit<SavingsGoal, 'id' | 'userId' | 'createdAt'>) => Promise<string>;
  updateGoal: (id: string, goal: Partial<SavingsGoal>) => Promise<void>;
  depositToGoal: (id: string, amount: number) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  clearAllUserData: () => Promise<void>;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [loading, setLoading] = useState(true);

  // Real-time Firestore sync
  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setGoals([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    // Subscribe to Transactions
    const txQuery = query(
      collection(db, 'users', user.uid, 'transactions'),
      orderBy('date', 'desc')
    );

    const unsubscribeTx = onSnapshot(
      txQuery,
      (snapshot) => {
        const txList: Transaction[] = [];
        snapshot.forEach((doc) => {
          txList.push({ id: doc.id, ...doc.data() } as Transaction);
        });
        setTransactions(txList);
        setLoading(false);
      },
      (error) => {
        console.warn('Transactions Firestore listen note:', error.message);
        // Fallback local storage cache if offline
        const localTx = localStorage.getItem(`arthik_tx_${user.uid}`);
        if (localTx) {
          try {
            setTransactions(JSON.parse(localTx));
          } catch {
            setTransactions([]);
          }
        } else {
          setTransactions([]);
        }
        setLoading(false);
      }
    );

    // Subscribe to Goals
    const goalsQuery = query(
      collection(db, 'users', user.uid, 'goals'),
      orderBy('deadline', 'asc')
    );

    const unsubscribeGoals = onSnapshot(
      goalsQuery,
      (snapshot) => {
        const goalList: SavingsGoal[] = [];
        snapshot.forEach((doc) => {
          goalList.push({ id: doc.id, ...doc.data() } as SavingsGoal);
        });
        setGoals(goalList);
      },
      (error) => {
        console.warn('Goals Firestore listen note:', error.message);
        const localGoals = localStorage.getItem(`arthik_goals_${user.uid}`);
        if (localGoals) {
          try {
            setGoals(JSON.parse(localGoals));
          } catch {
            setGoals([]);
          }
        } else {
          setGoals([]);
        }
      }
    );

    return () => {
      unsubscribeTx();
      unsubscribeGoals();
    };
  }, [user]);

  // Add Transaction
  const addTransaction = async (tx: Omit<Transaction, 'id' | 'userId' | 'createdAt'>): Promise<string> => {
    if (!user) throw new Error('User must be logged in to add transactions');
    
    const newTx = {
      ...tx,
      userId: user.uid,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      const docRef = await addDoc(collection(db, 'users', user.uid, 'transactions'), newTx);
      return docRef.id;
    } catch (err: any) {
      // Offline fallback
      const localId = 'local_' + Date.now();
      const updated = [{ ...newTx, id: localId }, ...transactions];
      setTransactions(updated);
      localStorage.setItem(`arthik_tx_${user.uid}`, JSON.stringify(updated));
      return localId;
    }
  };

  // Update Transaction
  const updateTransaction = async (id: string, tx: Partial<Transaction>) => {
    if (!user) return;
    try {
      const txRef = doc(db, 'users', user.uid, 'transactions', id);
      await updateDoc(txRef, {
        ...tx,
        updatedAt: new Date().toISOString(),
      });
    } catch {
      const updated = transactions.map(t => t.id === id ? { ...t, ...tx } : t);
      setTransactions(updated);
      localStorage.setItem(`arthik_tx_${user.uid}`, JSON.stringify(updated));
    }
  };

  // Delete Transaction
  const deleteTransaction = async (id: string) => {
    if (!user) return;
    try {
      const txRef = doc(db, 'users', user.uid, 'transactions', id);
      await deleteDoc(txRef);
    } catch {
      const updated = transactions.filter(t => t.id !== id);
      setTransactions(updated);
      localStorage.setItem(`arthik_tx_${user.uid}`, JSON.stringify(updated));
    }
  };

  // Add Goal
  const addGoal = async (goal: Omit<SavingsGoal, 'id' | 'userId' | 'createdAt'>): Promise<string> => {
    if (!user) throw new Error('User must be logged in to add goals');
    const newGoal = {
      ...goal,
      userId: user.uid,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      const docRef = await addDoc(collection(db, 'users', user.uid, 'goals'), newGoal);
      return docRef.id;
    } catch {
      const localId = 'goal_' + Date.now();
      const updated = [...goals, { ...newGoal, id: localId }];
      setGoals(updated);
      localStorage.setItem(`arthik_goals_${user.uid}`, JSON.stringify(updated));
      return localId;
    }
  };

  // Update Goal
  const updateGoal = async (id: string, goal: Partial<SavingsGoal>) => {
    if (!user) return;
    try {
      const goalRef = doc(db, 'users', user.uid, 'goals', id);
      await updateDoc(goalRef, {
        ...goal,
        updatedAt: new Date().toISOString(),
      });
    } catch {
      const updated = goals.map(g => g.id === id ? { ...g, ...goal } : g);
      setGoals(updated);
      localStorage.setItem(`arthik_goals_${user.uid}`, JSON.stringify(updated));
    }
  };

  // Deposit to Goal
  const depositToGoal = async (id: string, amount: number) => {
    if (!user || amount <= 0) return;
    const targetGoal = goals.find(g => g.id === id);
    if (!targetGoal) return;

    const newAmount = targetGoal.currentAmount + amount;
    await updateGoal(id, { currentAmount: newAmount });

    // Also optionally log as an Investment/Savings expense
    await addTransaction({
      title: `Deposit to Goal: ${targetGoal.title}`,
      amount,
      type: 'expense',
      category: 'Investments & SIP',
      date: new Date().toISOString().split('T')[0],
      description: `Fund allocated towards target savings goal`,
      paymentMethod: 'UPI',
    });
  };

  // Delete Goal
  const deleteGoal = async (id: string) => {
    if (!user) return;
    try {
      const goalRef = doc(db, 'users', user.uid, 'goals', id);
      await deleteDoc(goalRef);
    } catch {
      const updated = goals.filter(g => g.id !== id);
      setGoals(updated);
      localStorage.setItem(`arthik_goals_${user.uid}`, JSON.stringify(updated));
    }
  };

  // Clear All User Data (Hard reset)
  const clearAllUserData = async () => {
    if (!user) return;
    try {
      const txSnapshot = await getDocs(collection(db, 'users', user.uid, 'transactions'));
      const goalsSnapshot = await getDocs(collection(db, 'users', user.uid, 'goals'));

      const batch = writeBatch(db);
      txSnapshot.forEach(d => batch.delete(d.ref));
      goalsSnapshot.forEach(d => batch.delete(d.ref));
      await batch.commit();

      setTransactions([]);
      setGoals([]);
      localStorage.removeItem(`arthik_tx_${user.uid}`);
      localStorage.removeItem(`arthik_goals_${user.uid}`);
    } catch (err: any) {
      setTransactions([]);
      setGoals([]);
      localStorage.removeItem(`arthik_tx_${user.uid}`);
      localStorage.removeItem(`arthik_goals_${user.uid}`);
    }
  };

  // Compute Financial Health Metrics
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  let totalIncome = 0;
  let totalExpense = 0;
  let monthlyIncome = 0;
  let monthlyExpense = 0;

  let needsExpense = 0;
  let wantsExpense = 0;
  let savingsExpense = 0;

  const categoryExpenses: Record<string, number> = {};

  transactions.forEach((tx) => {
    const txDate = new Date(tx.date);
    const isThisMonth = txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear;

    if (tx.type === 'income') {
      totalIncome += tx.amount;
      if (isThisMonth) {
        monthlyIncome += tx.amount;
      }
    } else {
      totalExpense += tx.amount;
      if (isThisMonth) {
        monthlyExpense += tx.amount;
        
        // Categorize for 50/30/20
        const catMeta = EXPENSE_CATEGORIES.find(c => c.id === tx.category || c.name === tx.category);
        const budgetType = catMeta ? catMeta.budgetType : 'wants';
        
        if (budgetType === 'needs') needsExpense += tx.amount;
        else if (budgetType === 'savings') savingsExpense += tx.amount;
        else wantsExpense += tx.amount;

        categoryExpenses[tx.category] = (categoryExpenses[tx.category] || 0) + tx.amount;
      }
    }
  });

  const totalBalance = totalIncome - totalExpense;
  const netSavings = monthlyIncome - monthlyExpense;
  const savingsRate = monthlyIncome > 0 ? Math.round((netSavings / monthlyIncome) * 100) : 0;

  const baseForSplit = monthlyIncome > 0 ? monthlyIncome : (monthlyExpense || 1);
  const needsPercent = Math.round((needsExpense / baseForSplit) * 100);
  const wantsPercent = Math.round((wantsExpense / baseForSplit) * 100);
  const savingsPercent = Math.max(0, 100 - needsPercent - wantsPercent);

  // Top spending category
  let topSpendingCategory = 'None';
  let maxCatAmount = 0;
  Object.entries(categoryExpenses).forEach(([cat, amt]) => {
    if (amt > maxCatAmount) {
      maxCatAmount = amt;
      topSpendingCategory = cat;
    }
  });

  // Calculate Financial Health Score (0 - 100)
  let healthScore = 50;
  if (savingsRate >= 30) healthScore += 25;
  else if (savingsRate >= 20) healthScore += 15;
  else if (savingsRate >= 10) healthScore += 5;
  else healthScore -= 10;

  if (needsPercent <= 50) healthScore += 15;
  if (wantsPercent <= 30) healthScore += 10;
  
  const totalGoalsTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);
  const totalGoalsSaved = goals.reduce((acc, g) => acc + g.currentAmount, 0);
  if (totalGoalsTarget > 0 && totalGoalsSaved / totalGoalsTarget >= 0.5) {
    healthScore += 10;
  }

  healthScore = Math.min(100, Math.max(10, healthScore));

  const metrics: FinancialHealthMetrics = {
    totalBalance,
    monthlyIncome,
    monthlyExpense,
    netSavings,
    savingsRate,
    needsPercent,
    wantsPercent,
    savingsPercent,
    healthScore,
    topSpendingCategory,
    totalGoalsTarget,
    totalGoalsSaved,
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        goals,
        loading,
        metrics,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addGoal,
        updateGoal,
        depositToGoal,
        deleteGoal,
        clearAllUserData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};
