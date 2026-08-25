import React, { useState } from 'react';
import { 
  Target, 
  Plus, 
  Calendar, 
  TrendingUp, 
  Coins, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Trash2, 
  Edit3, 
  Sparkles,
  ShieldCheck,
  Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useFinance } from '../../context/FinanceContext';
import { SavingsGoal } from '../../types';
import { formatINR, formatCompactINR, formatDate } from '../../utils/formatters';

interface GoalsTabProps {
  onOpenCreateGoal: () => void;
  onOpenDeposit: (goal: SavingsGoal) => void;
  onEditGoal: (goal: SavingsGoal) => void;
}

export const GoalsTab: React.FC<GoalsTabProps> = ({
  onOpenCreateGoal,
  onOpenDeposit,
  onEditGoal,
}) => {
  const { goals, deleteGoal, metrics } = useFinance();

  const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const totalSaved = goals.reduce((sum, g) => sum + g.currentAmount, 0);
  const overallProgress = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;

  // Compute stats for individual goal
  const calculateGoalStats = (goal: SavingsGoal) => {
    const progress = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
    const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

    const deadlineDate = new Date(goal.deadline);
    const today = new Date();
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const monthsLeft = Math.max(1, Math.ceil(diffDays / 30));

    const requiredMonthlySavings = remaining > 0 ? Math.ceil(remaining / monthsLeft) : 0;

    let status: 'achieved' | 'on_track' | 'urgent' = 'on_track';
    if (progress >= 100) status = 'achieved';
    else if (diffDays < 30 && progress < 80) status = 'urgent';

    return { progress, remaining, diffDays, monthsLeft, requiredMonthlySavings, status };
  };

  return (
    <div className="space-y-6">
      {/* Header & Goal Creator Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Savings Goals & Milestone Vault
          </h2>
          <p className="text-xs text-slate-500">
            Set target deadlines, compute required monthly SIPs, and track savings progress in ₹
          </p>
        </div>

        <button
          onClick={onOpenCreateGoal}
          className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 active:scale-95"
        >
          <Plus className="h-4 w-4" />
          <span>Create New Goal</span>
        </button>
      </div>

      {/* Cumulative Goal Progress Banner */}
      <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-indigo-500/10 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Total Goals Portfolio Progress
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-extrabold text-slate-900">
                {formatINR(totalSaved)}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                of {formatINR(totalTarget)} target
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[11px] font-medium text-slate-500">Overall Completion</div>
              <div className="font-mono text-xl font-bold text-emerald-600">
                {overallProgress}%
              </div>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <Target className="h-6 w-6" />
            </div>
          </div>
        </div>

        {/* Global progress bar */}
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500 transition-all duration-700"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {goals.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-slate-300 py-16 text-center">
            <Target className="mx-auto h-10 w-10 text-slate-400" />
            <h3 className="mt-3 text-sm font-bold text-slate-700">
              No Savings Goals Configured
            </h3>
            <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
              Start by creating an Emergency Fund goal or setting a target for your dream gadget or trip.
            </p>
            <button
              onClick={onOpenCreateGoal}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Goal Now</span>
            </button>
          </div>
        ) : (
          goals.map((goal) => {
            const { progress, remaining, diffDays, monthsLeft, requiredMonthlySavings, status } = calculateGoalStats(goal);

            return (
              <div
                key={goal.id}
                className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-emerald-500/40 hover:shadow-md"
              >
                <div>
                  {/* Top Category Badge & Action Buttons */}
                  <div className="flex items-start justify-between">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {goal.category || 'Savings Goal'}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onEditGoal(goal)}
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        title="Edit Goal"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete Goal"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Goal Title */}
                  <h3 className="mt-2.5 text-sm font-bold text-slate-900">
                    {goal.title}
                  </h3>

                  {/* Target & Saved Amounts */}
                  <div className="mt-3 flex items-baseline justify-between">
                    <div>
                      <div className="text-[10px] uppercase font-semibold text-slate-400">Current Saved</div>
                      <div className="font-mono text-lg font-bold text-emerald-600">
                        {formatINR(goal.currentAmount)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] uppercase font-semibold text-slate-400">Target Amount</div>
                      <div className="font-mono text-sm font-bold text-slate-700">
                        {formatINR(goal.targetAmount)}
                      </div>
                    </div>
                  </div>

                  {/* Goal Progress Bar */}
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] font-medium text-slate-500 mb-1">
                      <span>{progress}% Completed</span>
                      <span>{formatINR(remaining)} Left</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          progress >= 100
                            ? 'bg-emerald-500'
                            : progress >= 50
                            ? 'bg-teal-500'
                            : 'bg-indigo-500'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Deadline & Monthly Requirement pill */}
                  <div className="mt-4 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600 space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span>Deadline: {formatDate(goal.deadline)}</span>
                      </div>
                      <span className={`font-semibold text-[10px] px-1.5 py-0.2 rounded-md ${
                        diffDays > 0 ? 'bg-slate-200/70 text-slate-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {diffDays > 0 ? `${diffDays} days left` : 'Expired'}
                      </span>
                    </div>

                    {remaining > 0 && diffDays > 0 && (
                      <div className="flex items-center justify-between text-[11px] border-t border-slate-200/60 pt-1">
                        <span className="text-slate-500">Target Monthly SIP:</span>
                        <span className="font-mono font-bold text-slate-900">
                          {formatINR(requiredMonthlySavings)}/mo
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Deposit Button */}
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => onOpenDeposit(goal)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2 text-xs font-bold text-slate-800 transition hover:bg-emerald-600 hover:text-white"
                  >
                    <Coins className="h-3.5 w-3.5" />
                    <span>Deposit / Add Funds</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
