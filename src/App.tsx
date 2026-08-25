import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LandingHero } from './components/LandingHero';
import { LoginModal } from './components/LoginModal';
import { PinLockModal } from './components/PinLockModal';
import { AddTransactionModal } from './components/AddTransactionModal';
import { AddGoalModal } from './components/AddGoalModal';

import { DashboardTab } from './components/tabs/DashboardTab';
import { TrackerTab } from './components/tabs/TrackerTab';
import { AnalyticsTab } from './components/tabs/AnalyticsTab';
import { GoalsTab } from './components/tabs/GoalsTab';
import { InvestmentsTab } from './components/tabs/InvestmentsTab';
import { ChatbotTab } from './components/tabs/ChatbotTab';
import { SettingsTab } from './components/tabs/SettingsTab';

import { TabType, Transaction, SavingsGoal } from './types';

const MainAppLayout: React.FC = () => {
  const { user, isPinLocked, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Modals state
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showAddTxModal, setShowAddTxModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [goalModalMode, setGoalModalMode] = useState<'create' | 'deposit'>('create');

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-900">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-emerald-600 border-t-transparent" />
          <p className="text-xs font-semibold text-slate-600">Loading FinTracker Platform...</p>
        </div>
      </div>
    );
  }

  // If user is not authenticated, show landing hero
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-emerald-500 selection:text-white">
        <LandingHero 
          onOpenLogin={() => setShowLoginModal(true)} 
          onGetStarted={() => setShowLoginModal(true)}
        />
        <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900">
      {/* Top Navigation */}
      <Navbar
        onOpenAddModal={() => {
          setEditingTransaction(null);
          setShowAddTxModal(true);
        }}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        onOpenAiChat={() => setActiveTab('chatbot')}
      />

      {/* Main Container */}
      <div className="mx-auto flex max-w-7xl">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            setSidebarOpen(false);
          }}
          isOpenMobile={sidebarOpen}
          onCloseMobile={() => setSidebarOpen(false)}
        />

        {/* Center Content View */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          {activeTab === 'dashboard' && (
            <DashboardTab
              onNavigate={(tab) => setActiveTab(tab)}
              onOpenAddModal={() => {
                setEditingTransaction(null);
                setShowAddTxModal(true);
              }}
              onEditTransaction={(tx) => {
                setEditingTransaction(tx);
                setShowAddTxModal(true);
              }}
            />
          )}

          {activeTab === 'tracker' && (
            <TrackerTab
              onOpenAddModal={() => {
                setEditingTransaction(null);
                setShowAddTxModal(true);
              }}
              onEditTransaction={(tx) => {
                setEditingTransaction(tx);
                setShowAddTxModal(true);
              }}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsTab
              onEditTransaction={(tx) => {
                setEditingTransaction(tx);
                setShowAddTxModal(true);
              }}
            />
          )}

          {activeTab === 'goals' && (
            <GoalsTab
              onOpenCreateGoal={() => {
                setEditingGoal(null);
                setGoalModalMode('create');
                setShowGoalModal(true);
              }}
              onOpenDeposit={(goal) => {
                setEditingGoal(goal);
                setGoalModalMode('deposit');
                setShowGoalModal(true);
              }}
              onEditGoal={(goal) => {
                setEditingGoal(goal);
                setGoalModalMode('create');
                setShowGoalModal(true);
              }}
            />
          )}

          {activeTab === 'investments' && <InvestmentsTab />}

          {activeTab === 'chatbot' && <ChatbotTab />}

          {activeTab === 'settings' && <SettingsTab />}
        </main>
      </div>

      {/* Modals */}
      <AddTransactionModal
        isOpen={showAddTxModal}
        onClose={() => {
          setShowAddTxModal(false);
          setEditingTransaction(null);
        }}
        initialData={editingTransaction}
      />

      <AddGoalModal
        isOpen={showGoalModal}
        onClose={() => {
          setShowGoalModal(false);
          setEditingGoal(null);
        }}
        initialData={editingGoal}
        mode={goalModalMode}
      />

      {/* PIN Lock Screen Modal (Triggered if enabled and app is locked) */}
      <PinLockModal isOpen={isPinLocked} />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <FinanceProvider>
        <MainAppLayout />
      </FinanceProvider>
    </AuthProvider>
  );
}
