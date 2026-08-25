import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const PinLockModal: React.FC = () => {
  const { isPinLocked, unlockWithPin, signOut, userProfile } = useAuth();
  const [enteredPin, setEnteredPin] = useState('');
  const [error, setError] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const handleValidatePin = useCallback((pinToTest: string) => {
    setTimeout(() => {
      const success = unlockWithPin(pinToTest);
      if (!success) {
        setError(true);
        setEnteredPin('');
        // Return focus to first input on failure
        inputRefs.current[0]?.focus();
      }
    }, 100);
  }, [unlockWithPin]);

  const handleDigit = useCallback((digit: string) => {
    if (enteredPin.length < 4) {
      const next = enteredPin + digit;
      setEnteredPin(next);
      setError(false);

      // Advance focus to next input slot
      const nextIndex = Math.min(next.length, 3);
      inputRefs.current[nextIndex]?.focus();

      if (next.length === 4) {
        handleValidatePin(next);
      }
    }
  }, [enteredPin, handleValidatePin]);

  const handleBackspace = useCallback(() => {
    if (enteredPin.length > 0) {
      const next = enteredPin.slice(0, -1);
      setEnteredPin(next);
      setError(false);
      const prevIndex = Math.max(0, next.length);
      inputRefs.current[prevIndex]?.focus();
    }
  }, [enteredPin]);

  const handleClear = useCallback(() => {
    setEnteredPin('');
    setError(false);
    inputRefs.current[0]?.focus();
  }, []);

  // Autofocus the first box when lock modal appears
  useEffect(() => {
    if (isPinLocked) {
      setEnteredPin('');
      setError(false);
      const timer = setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isPinLocked]);

  // Global window keyboard listener to capture physical keyboard (top-row numbers, numpad, Backspace, Enter, Esc)
  useEffect(() => {
    if (!isPinLocked) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if modifier keys are held
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      // Capture standard top-row numbers (0-9) or Numpad numbers (Numpad0 - Numpad9)
      const numMatch = e.key.match(/^[0-9]$/);
      if (numMatch) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.code && e.code.startsWith('Numpad') && e.code.length === 7) {
        const numChar = e.code.replace('Numpad', '');
        if (/^[0-9]$/.test(numChar)) {
          e.preventDefault();
          handleDigit(numChar);
        }
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape' || e.key === 'Delete') {
        e.preventDefault();
        handleClear();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (enteredPin.length === 4) {
          handleValidatePin(enteredPin);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPinLocked, enteredPin, handleDigit, handleBackspace, handleClear, handleValidatePin]);

  if (!isPinLocked) return null;

  // Handle direct input on individual box (for accessibility & direct focus typing)
  const handleInputChange = (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const cleanDigits = val.replace(/\D/g, '');

    if (!cleanDigits) {
      // User erased
      handleBackspace();
      return;
    }

    if (cleanDigits.length === 1) {
      // Single digit typed
      const currentChars = enteredPin.split('');
      currentChars[idx] = cleanDigits;
      const next = currentChars.join('').slice(0, 4);
      setEnteredPin(next);
      setError(false);

      if (idx < 3) {
        inputRefs.current[idx + 1]?.focus();
      }
      if (next.length === 4) {
        handleValidatePin(next);
      }
    } else if (cleanDigits.length > 1) {
      // Paste of multiple digits
      const pasted = cleanDigits.slice(0, 4);
      setEnteredPin(pasted);
      setError(false);
      const nextIndex = Math.min(pasted.length, 3);
      inputRefs.current[nextIndex]?.focus();
      if (pasted.length === 4) {
        handleValidatePin(pasted);
      }
    }
  };

  const handleInputKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !enteredPin[idx] && idx > 0) {
      e.preventDefault();
      inputRefs.current[idx - 1]?.focus();
      handleBackspace();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < 3) {
      e.preventDefault();
      inputRefs.current[idx + 1]?.focus();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div 
        className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-2xl"
        onClick={() => {
          // Focus the next empty slot or last slot if modal body clicked
          const nextIndex = Math.min(enteredPin.length, 3);
          inputRefs.current[nextIndex]?.focus();
        }}
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <Lock className="h-7 w-7" />
        </div>

        <h3 className="mt-4 text-lg font-bold text-slate-900">
          App Security Lock
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Enter your 4-digit PIN using your laptop keyboard or the numpad below
        </p>

        {/* Interactive PIN / OTP Input Boxes */}
        <div className="my-6 flex justify-center gap-3">
          {[0, 1, 2, 3].map((idx) => {
            const hasDigit = enteredPin.length > idx;
            return (
              <div key={idx} className="relative">
                <input
                  ref={(el) => { inputRefs.current[idx] = el; }}
                  id={`pin-input-${idx}`}
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={idx === 0 ? 4 : 1}
                  autoComplete="one-time-code"
                  value={hasDigit ? enteredPin[idx] : ''}
                  onChange={(e) => handleInputChange(idx, e)}
                  onKeyDown={(e) => handleInputKeyDown(idx, e)}
                  onFocus={(e) => e.target.select()}
                  className={`h-12 w-12 rounded-2xl border text-center font-mono text-xl font-bold tracking-widest transition-all outline-hidden ${
                    hasDigit
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-sm shadow-emerald-500/10'
                      : 'border-slate-300 bg-slate-50 text-slate-900 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20'
                  } ${error ? 'border-rose-500 bg-rose-50 text-rose-900 animate-shake' : ''}`}
                />
              </div>
            );
          })}
        </div>

        {error && (
          <p className="mb-4 flex items-center justify-center gap-1 text-xs font-semibold text-rose-600">
            <AlertCircle className="h-3.5 w-3.5" /> Incorrect PIN. Please try again.
          </p>
        )}

        {/* On-Screen Numeric Keypad */}
        <div className="grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              id={`pin-key-${digit}`}
              onClick={(e) => {
                e.stopPropagation();
                handleDigit(digit);
              }}
              className="flex h-12 items-center justify-center rounded-2xl bg-slate-50 text-base font-bold text-slate-800 shadow-xs transition hover:bg-slate-100 active:scale-95 cursor-pointer"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            id="pin-key-clear"
            onClick={(e) => {
              e.stopPropagation();
              handleClear();
            }}
            className="flex h-12 items-center justify-center rounded-2xl bg-slate-50 text-xs font-medium text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            id="pin-key-0"
            onClick={(e) => {
              e.stopPropagation();
              handleDigit('0');
            }}
            className="flex h-12 items-center justify-center rounded-2xl bg-slate-50 text-base font-bold text-slate-800 shadow-xs hover:bg-slate-100 active:scale-95 cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            id="pin-key-del"
            onClick={(e) => {
              e.stopPropagation();
              handleBackspace();
            }}
            className="flex h-12 items-center justify-center rounded-2xl bg-slate-50 text-xs font-medium text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            Del
          </button>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4">
          <button
            type="button"
            id="pin-forgot-signout-btn"
            onClick={(e) => {
              e.stopPropagation();
              signOut();
            }}
            className="text-xs font-medium text-slate-500 hover:text-rose-600 transition"
          >
            Forgot PIN? Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

