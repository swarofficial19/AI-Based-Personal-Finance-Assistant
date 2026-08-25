import React, { useState } from 'react';
import { 
  ShieldCheck, 
  User, 
  AlertCircle,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LoginModalProps {
  isOpen: boolean;
  onClose?: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const { signInWithGoogle, authError, loading } = useAuth();
  const [preferredName, setPreferredName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    try {
      setSubmitting(true);
      await signInWithGoogle(preferredName.trim() || undefined);
      if (onClose) onClose();
    } catch (err) {
      // Error handled in AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl transition-all sm:p-8">
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        )}

        {/* Brand Heading */}
        <div className="text-center">
          <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
            Welcome to FinTracker
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            AI-Powered Indian Personal Finance & Wealth Management
          </p>
        </div>

        {/* Display Name Input */}
        <div className="mt-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Preferred Display Name (Optional)
          </label>
          <div className="relative mt-1.5">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <User className="h-4 w-4" />
            </div>
            <input
              id="login-preferred-name-input"
              type="text"
              value={preferredName}
              onChange={(e) => setPreferredName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-hidden"
            />
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Will be used for personalized Gemini AI financial greetings.
          </p>
        </div>

        {/* Error notification if any */}
        {authError && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p>{authError}</p>
            </div>
          </div>
        )}

        {/* Google Sign-In Button */}
        <div className="mt-6">
          <button
            id="google-signin-btn"
            disabled={loading || submitting}
            onClick={handleGoogleLogin}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white py-3 px-4 text-xs font-bold text-slate-800 shadow-xs transition hover:bg-slate-50 hover:border-slate-400 active:scale-98 disabled:opacity-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{submitting ? 'Connecting with Google...' : 'Sign In with Google'}</span>
          </button>
        </div>

        {/* Security Footer Note */}
        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            <span>Encrypted Firebase Auth & Firestore Vault</span>
          </div>
        </div>
      </div>
    </div>
  );
};
