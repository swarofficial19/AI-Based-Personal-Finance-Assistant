import React, { useState, useEffect } from 'react';
import { 
  X, 
  Target, 
  Plus, 
  Calendar, 
  IndianRupee, 
  ShieldCheck, 
  Check, 
  Sparkles,
  Coins
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useFinance } from '../context/FinanceContext';
import { SavingsGoal } from '../types';
import { formatINR } from '../utils/formatters';

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: SavingsGoal | null;
  mode?: 'create' | 'deposit';
}

const GOAL_CATEGORIES = [
  { id: 'Emergency Reserve', name: 'Emergency Fund (3-6 Months)' },
  { id: 'Gold & Hedge', name: 'Sovereign Gold / Gold Reserve' },
  { id: 'Retirement & Long Term', name: 'Retirement / NPS / PPF' },
  { id: 'Gadgets & Tech', name: 'Gadgets & Electronics' },
  { id: 'Travel & Vacation', name: 'Travel & Holiday' },
  { id: 'Vehicle / Bike / Car', name: 'Vehicle / Down Payment' },
  { id: 'Home / Real Estate', name: 'Home Renovation / Down Payment' },
  { id: 'Higher Education', name: 'Higher Education / Certifications' },
  { id: 'Other Milestone', name: 'Custom Financial Milestone' },
];

export const AddGoalModal: React.FC<AddGoalModalProps> = ({
  isOpen,
  onClose,
  initialData,
  mode = 'create',
}) => {
  const { addGoal, updateGoal, depositToGoal } = useFinance();

  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [category, setCategory] = useState(GOAL_CATEGORIES[0].id);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setTargetAmount(initialData.targetAmount.toString());
      setCurrentAmount(initialData.currentAmount.toString());
      setDeadline(initialData.deadline);
      setCategory(initialData.category || GOAL_CATEGORIES[0].id);
      setDepositAmount('5000');
    } else {
      setTitle('');
      setTargetAmount('');
      setCurrentAmount('0');
      setDepositAmount('5000');
      const future = new Date();
      future.setMonth(future.getMonth() + 6);
      setDeadline(future.toISOString().split('T')[0]);
      setCategory(GOAL_CATEGORIES[0].id);
    }
    setError(null);
  }, [initialData, isOpen, mode]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'deposit' && initialData) {
      const depNum = parseFloat(depositAmount);
      if (isNaN(depNum) || depNum <= 0) {
        setError('Please enter a valid deposit amount in ₹');
        return;
      }

      try {
        setSubmitting(true);
        await depositToGoal(initialData.id, depNum);
        
        // Trigger celebratory confetti
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10b981', '#06b6d4', '#f59e0b', '#6366f1']
        });

        onClose();
      } catch (err: any) {
        setError(err?.message || 'Failed to deposit funds');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const targetNum = parseFloat(targetAmount);
    const currNum = parseFloat(currentAmount) || 0;

    if (!title.trim()) {
      setError('Please provide a goal title');
      return;
    }

    if (isNaN(targetNum) || targetNum <= 0) {
      setError('Please enter a valid target amount in ₹');
      return;
    }

    if (!deadline) {
      setError('Please choose a target deadline date');
      return;
    }

    try {
      setSubmitting(true);
      if (initialData) {
        await updateGoal(initialData.id, {
          title: title.trim(),
          targetAmount: targetNum,
          currentAmount: currNum,
          deadline,
          category,
        });
      } else {
        await addGoal({
          title: title.trim(),
          targetAmount: targetNum,
          currentAmount: currNum,
          deadline,
          category,
        });
      }

      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 }
      });

      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save goal');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl transition-all">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              {mode === 'deposit' ? <Coins className="h-4 w-4" /> : <Target className="h-4 w-4" />}
            </div>
            <h3 className="text-base font-bold text-slate-900">
              {mode === 'deposit' ? `Deposit to ${initialData?.title}` : initialData ? 'Edit Savings Goal' : 'Create Target Goal'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {mode === 'deposit' && initialData ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Current Progress:</span>
                  <span className="font-mono font-bold text-slate-900">
                    {formatINR(initialData.currentAmount)} / {formatINR(initialData.targetAmount)}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div 
                    className="h-full bg-emerald-500 transition-all"
                    style={{ width: `${Math.min(100, (initialData.currentAmount / initialData.targetAmount) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Amount to Deposit in ₹ (INR) *
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500 font-mono font-bold">
                    ₹
                  </div>
                  <input
                    type="number"
                    step="any"
                    min="1"
                    required
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    placeholder="5000"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-8 pr-3 font-mono text-sm font-bold text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div className="mt-2 flex gap-2">
                  {[1000, 5000, 10000, 25000].map((quick) => (
                    <button
                      key={quick}
                      type="button"
                      onClick={() => setDepositAmount(quick.toString())}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      +{formatINR(quick)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Goal Name *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 6-Month Emergency Buffer or Goa Trip"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Target in ₹ *
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500 font-mono font-bold">
                      ₹
                    </span>
                    <input
                      type="number"
                      required
                      min="1"
                      value={targetAmount}
                      onChange={(e) => setTargetAmount(e.target.value)}
                      placeholder="150000"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-8 pr-3 font-mono text-xs font-bold text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Current Saved in ₹
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500 font-mono font-bold">
                      ₹
                    </span>
                    <input
                      type="number"
                      min="0"
                      value={currentAmount}
                      onChange={(e) => setCurrentAmount(e.target.value)}
                      placeholder="25000"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-8 pr-3 font-mono text-xs font-bold text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-hidden"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-hidden"
                  >
                    {GOAL_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Target Deadline *
                  </label>
                  <input
                    type="date"
                    required
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-hidden"
                  />
                </div>
              </div>
            </>
          )}

          <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white py-2.5 px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 py-2.5 px-5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-95 disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              <span>{submitting ? 'Saving...' : mode === 'deposit' ? 'Confirm Deposit' : initialData ? 'Update Goal' : 'Set Goal'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
