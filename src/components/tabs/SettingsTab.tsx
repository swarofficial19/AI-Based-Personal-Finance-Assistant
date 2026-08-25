import React, { useState } from 'react';
import { 
  Settings, 
  User, 
  Lock, 
  ShieldCheck, 
  Trash2, 
  LogOut, 
  Check, 
  AlertTriangle 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';

export const SettingsTab: React.FC = () => {
  const { userProfile, user, updateDisplayName, setAppPin, signOut } = useAuth();
  const { transactions, goals, clearAllUserData } = useFinance();

  // Display Name editing
  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [savedName, setSavedName] = useState(false);

  // PIN Lock settings
  const [pinInput, setPinInput] = useState('');
  const [pinSuccess, setPinSuccess] = useState<string | null>(null);

  // Clear data confirmation modal
  const [confirmWipeModal, setConfirmWipeModal] = useState(false);
  const [wiping, setWiping] = useState(false);
  const [wipedSuccess, setWipedSuccess] = useState(false);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    await updateDisplayName(displayName.trim());
    setSavedName(true);
    setTimeout(() => setSavedName(false), 2000);
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.length === 4 && /^\d+$/.test(pinInput)) {
      await setAppPin(pinInput);
      setPinSuccess('4-digit PIN lock configured successfully!');
      setPinInput('');
      setTimeout(() => setPinSuccess(null), 3000);
    } else {
      setPinSuccess('PIN must be exactly 4 digits');
    }
  };

  const handleRemovePin = async () => {
    await setAppPin(null);
    setPinSuccess('PIN lock disabled');
    setTimeout(() => setPinSuccess(null), 3000);
  };

  const handleWipeAll = async () => {
    try {
      setWiping(true);
      await clearAllUserData();
      setConfirmWipeModal(false);
      setWipedSuccess(true);
      setTimeout(() => setWipedSuccess(false), 3000);
    } finally {
      setWiping(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Preferences & Settings
        </h2>
        <p className="text-xs text-slate-500">
          Manage profile identity, security PIN, and database vault
        </p>
      </div>

      {wipedSuccess && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
          All your records have been permanently cleared from Firestore.
        </div>
      )}

      {/* 1. User Profile & Display Name */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-1">
          User Profile & Authentication
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Your active Google account details and preferred greeting name
        </p>

        <div className="flex items-center gap-4 mb-4 rounded-xl bg-slate-50 p-4 border border-slate-100">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt="Avatar"
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 font-bold text-lg">
              {userProfile?.displayName ? userProfile.displayName.charAt(0).toUpperCase() : <User className="h-6 w-6" />}
            </div>
          )}

          <div className="truncate">
            <h4 className="text-xs font-bold text-slate-900 truncate">
              {userProfile?.displayName || 'Finance Explorer'}
            </h4>
            <p className="text-[11px] text-slate-500 truncate">
              {user?.email || 'Logged in via Google Sign-In'}
            </p>
            <div className="mt-1 flex items-center gap-1 text-[10px] text-emerald-600 font-semibold">
              <ShieldCheck className="h-3 w-3" />
              <span>Firebase Verified Session</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveName} className="flex gap-2 max-w-md">
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Change display name"
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-hidden"
          />
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 active:scale-95"
          >
            {savedName ? <Check className="h-3.5 w-3.5" /> : null}
            <span>{savedName ? 'Saved' : 'Update Name'}</span>
          </button>
        </form>
      </div>

      {/* 2. Security & App PIN Lock */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-1">
          <Lock className="h-4 w-4 text-slate-700" />
          <h3 className="text-sm font-bold text-slate-900">
            App Security PIN Lock
          </h3>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          Set an optional 4-digit PIN to restrict unauthorized physical access to your financial balances.
        </p>

        {pinSuccess && (
          <div className="mb-4 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
            {pinSuccess}
          </div>
        )}

        <form onSubmit={handleSavePin} className="flex flex-wrap items-center gap-2 max-w-md">
          <input
            id="settings-pin-input"
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            autoComplete="off"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="Enter 4-digit PIN"
            className="w-36 rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 font-mono text-center text-xs tracking-widest text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-hidden"
          />
          <button
            type="submit"
            id="settings-set-pin-btn"
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-slate-800 active:scale-95"
          >
            Set PIN
          </button>

          {userProfile?.appPin && (
            <button
              type="button"
              id="settings-disable-pin-btn"
              onClick={handleRemovePin}
              className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
            >
              Disable PIN Lock
            </button>
          )}
        </form>
      </div>

      {/* 3. Data Management & Export / Wipe */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-1">
          Data Management & Firestore Storage
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Wipe database vault or reset your financial records.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setConfirmWipeModal(true)}
            className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete All My Data</span>
          </button>
        </div>
      </div>

      {/* 4. Account Sign Out */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Log Out Session
          </h3>
          <p className="text-xs text-slate-500">
            Sign out of your account on this browser
          </p>
        </div>

        <button
          onClick={signOut}
          className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-rose-700 active:scale-95"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Wipe Confirmation Modal */}
      {confirmWipeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="h-6 w-6" />
              <h4 className="text-base font-bold">Wipe All Financial Records?</h4>
            </div>

            <p className="mt-3 text-xs text-slate-600 leading-relaxed">
              This action will permanently delete all logged transactions, custom categories, and target savings goals from your Cloud Firestore collection. This action cannot be undone.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmWipeModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={wiping}
                onClick={handleWipeAll}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-rose-700 disabled:opacity-50"
              >
                {wiping ? 'Deleting...' : 'Yes, Delete Everything'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
