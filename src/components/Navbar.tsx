import React from 'react';
import { 
  Menu, 
  Plus, 
  Lock, 
  ShieldCheck,
  TrendingUp,
  User as UserIcon,
  LogOut,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { formatINR } from '../utils/formatters';

interface NavbarProps {
  onToggleSidebar: () => void;
  onOpenAddModal: () => void;
  onOpenAiChat: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  onToggleSidebar, 
  onOpenAddModal,
  onOpenAiChat
}) => {
  const { userProfile, signOut, lockApp, user } = useAuth();
  const { metrics } = useFinance();
  const [profileOpen, setProfileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md transition-colors sm:px-6 shadow-xs">
      {/* Left section: Sidebar trigger & Brand */}
      <div className="flex items-center gap-3">
        <button
          id="sidebar-toggle-btn"
          onClick={onToggleSidebar}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          title="Toggle Navigation Menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <div className="flex items-center gap-1.5">
              <span className="font-bold tracking-tight text-slate-900">FinTracker</span>
            </div>
            <p className="text-[11px] text-slate-500">AI Personal Finance Assistant</p>
          </div>
        </div>
      </div>

      {/* Center/Right metrics & actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Net Balance Pill */}
        <div className="hidden md:flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-1.5">
          <div className="text-right">
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">Net Balance</span>
            <div className={`font-mono text-sm font-bold ${metrics.totalBalance >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {formatINR(metrics.totalBalance)}
            </div>
          </div>
          <div className={`flex h-7 w-7 items-center justify-center rounded-md ${metrics.totalBalance >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
            <TrendingUp className="h-4 w-4" />
          </div>
        </div>

        {/* AI Advisor Shortcut */}
        <button
          id="navbar-ai-advisor-btn"
          onClick={onOpenAiChat}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition-all hover:bg-indigo-100"
        >
          <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
          <span>Ask AI</span>
        </button>

        {/* Quick Add Transaction Button */}
        <button
          id="navbar-quick-add-btn"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition-all hover:bg-emerald-700 active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden xs:inline">Log</span> Transaction
        </button>

        {/* PIN Lock shortcut if user configured PIN */}
        {userProfile?.appPin && (
          <button
            id="pin-lock-btn"
            onClick={lockApp}
            className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 transition-colors hover:bg-amber-100"
            title="Lock App with PIN"
          >
            <Lock className="h-4 w-4" />
          </button>
        )}

        {/* User Profile Avatar & Menu */}
        <div className="relative">
          <button
            id="user-profile-menu-btn"
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 rounded-lg border border-slate-200 p-1 transition hover:bg-slate-100"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt="Profile"
                referrerPolicy="no-referrer"
                className="h-7 w-7 rounded-md object-cover"
              />
            ) : (
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-200 text-xs font-bold text-slate-700">
                {userProfile?.displayName ? userProfile.displayName.charAt(0).toUpperCase() : <UserIcon className="h-4 w-4" />}
              </div>
            )}
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lg z-50">
              <div className="border-b border-slate-100 px-3 py-2">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {userProfile?.displayName || 'Finance User'}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {user?.email || 'Logged in with Google'}
                </p>
              </div>
              <div className="mt-1 space-y-1">
                <div className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Verified Account</span>
                </div>
                <button
                  id="profile-logout-btn"
                  onClick={() => {
                    setProfileOpen(false);
                    signOut();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
