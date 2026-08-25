import React from 'react';
import { 
  LayoutDashboard, 
  ArrowLeftRight, 
  LineChart, 
  Target, 
  TrendingUp, 
  Bot, 
  Settings, 
  LogOut,
  X
} from 'lucide-react';
import { TabType } from '../types';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';

interface SidebarProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  isCollapsedDesktop?: boolean;
  onToggleDesktop?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isOpenMobile,
  onCloseMobile,
  isCollapsedDesktop = false,
}) => {
  const { signOut } = useAuth();
  const { goals } = useFinance();

  const navItems = [
    {
      id: 'dashboard' as TabType,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
      description: 'Overview & metrics',
    },
    {
      id: 'tracker' as TabType,
      label: 'Income & Expense',
      icon: ArrowLeftRight,
      badge: null,
      description: 'Daily ledger & fast logging',
    },
    {
      id: 'analytics' as TabType,
      label: 'Analytics & History',
      icon: LineChart,
      badge: null,
      description: 'Trends & spending breakdown',
    },
    {
      id: 'goals' as TabType,
      label: 'Savings Goals',
      icon: Target,
      badge: goals.length > 0 ? `${goals.length}` : null,
      badgeColor: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
      description: 'Target goals & milestones',
    },
    {
      id: 'investments' as TabType,
      label: 'AI Investment Plan',
      icon: TrendingUp,
      badge: null,
      description: 'Asset allocation & SIPs',
    },
    {
      id: 'chatbot' as TabType,
      label: 'AI Financial Advisor',
      icon: Bot,
      badge: null,
      description: 'Interactive Indian advisory',
    },
    {
      id: 'settings' as TabType,
      label: 'Settings',
      icon: Settings,
      badge: null,
      description: 'Themes, PIN & Security',
    },
  ];

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpenMobile && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs transition-opacity lg:hidden"
        />
      )}

      {/* Main Sidebar Element */}
      <aside
        id="main-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-md transition-all duration-300 lg:static lg:z-auto ${
          isOpenMobile 
            ? 'translate-x-0 w-72' 
            : '-translate-x-full lg:translate-x-0'
        } ${isCollapsedDesktop ? 'lg:w-20' : 'lg:w-64'}`}
      >
        {/* Sidebar Header Brand (Shown on mobile or when expanded) */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
          <div className={`flex items-center gap-3 overflow-hidden transition-all ${isCollapsedDesktop ? 'lg:justify-center lg:w-full' : ''}`}>
            {(!isCollapsedDesktop || isOpenMobile) && (
              <div className="truncate">
                <span className="text-sm font-bold tracking-tight text-slate-900">FinTracker</span>
              </div>
            )}
          </div>

          {/* Mobile Close Button */}
          <button
            onClick={onCloseMobile}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 lg:hidden"
            title="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Tab Links */}
        <div className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
          {(!isCollapsedDesktop || isOpenMobile) && (
            <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Navigation
            </div>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                } ${isCollapsedDesktop && !isOpenMobile ? 'justify-center px-0' : ''}`}
                title={item.label}
              >
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-emerald-500 text-white shadow-xs' 
                    : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200 group-hover:text-slate-900'
                }`}>
                  <Icon className="h-4 w-4" />
                </div>

                {(!isCollapsedDesktop || isOpenMobile) && (
                  <div className="flex flex-1 items-center justify-between truncate text-left">
                    <span className="truncate">{item.label}</span>
                    {item.badge && (
                      <span className={`ml-2 inline-flex items-center rounded-md px-1.5 py-0.5 text-[9px] font-bold tracking-wider ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom User Controls */}
        <div className="border-t border-slate-100 p-3">
          <button
            id="sidebar-logout-btn"
            onClick={signOut}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 ${
              isCollapsedDesktop && !isOpenMobile ? 'justify-center px-0' : ''
            }`}
            title="Log Out"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {(!isCollapsedDesktop || isOpenMobile) && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

