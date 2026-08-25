import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  User, 
  Copy, 
  Check, 
  Trash2, 
  IndianRupee, 
  TrendingUp, 
  HelpCircle,
  ShieldCheck,
  Zap,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { ChatMessage } from '../../types';
import { formatINR } from '../../utils/formatters';

const QUICK_PROMPTS = [
  'How should I divide my monthly income using the 50-30-20 rule in India?',
  'What are the best tax-saving investments under the New vs Old Tax Regime?',
  'How can I build a 6-month emergency fund starting with ₹5,000/month?',
  'Suggest a diversified mutual fund SIP portfolio for long-term growth.',
  'How does Sovereign Gold Bond (SGB) compare to physical gold and Gold ETFs?',
  'What is the difference between PPF, NPS, and ELSS mutual funds?',
];

export const ChatbotTab: React.FC = () => {
  const { userProfile, user } = useAuth();
  const { metrics, transactions, goals } = useFinance();

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem(`fintracker_chat_${user?.uid || 'guest'}`) || localStorage.getItem(`arthik_chat_${user?.uid || 'guest'}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Fallback
      }
    }
    return [
      {
        id: 'msg_welcome',
        role: 'model',
        content: `Hello! I am **FinTracker**, your dedicated personal financial advisor and wealth strategist.\n\nI can help you with:\n- **SIP & Mutual Funds Allocation** (Nifty 50, Flexi-Cap, ELSS)\n- **Indian Tax Regimes & Deductions** (New vs Old Regime)\n- **Budgeting & Expense Optimization** (50/30/20 Framework)\n- **Emergency Funds, PPF, NPS & Sovereign Gold**\n\nAsk me anything or select a topic below to begin!`,
        timestamp: new Date().toISOString(),
      },
    ];
  });

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Persist chat to local storage per user
  useEffect(() => {
    if (user) {
      localStorage.setItem(`fintracker_chat_${user.uid}`, JSON.stringify(messages));
    }
  }, [messages, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const userMessage: ChatMessage = {
      id: 'usr_' + Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      // Build live user financial snapshot for context
      const userContext = {
        displayName: userProfile?.displayName,
        monthlyIncome: metrics.monthlyIncome,
        monthlyExpense: metrics.monthlyExpense,
        netSavings: metrics.netSavings,
        savingsRate: metrics.savingsRate + '%',
        totalBalance: metrics.totalBalance,
        topSpendingCategory: metrics.topSpendingCategory,
        activeGoalsCount: goals.length,
        goals: goals.map(g => ({ title: g.title, target: g.targetAmount, current: g.currentAmount })),
      };

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          userContext,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to reach Gemini API backend');
      }

      const data = await response.json();
      const botMessage: ChatMessage = {
        id: 'bot_' + Date.now(),
        role: 'model',
        content: data.reply || 'I am ready to help. Please feel free to ask another question.',
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (err: any) {
      const errorMessage: ChatMessage = {
        id: 'err_' + Date.now(),
        role: 'model',
        content: `I encountered an issue connecting to the AI service. Please check your internet connection or ensure your GEMINI_API_KEY is configured in the environment settings.\n\n*Error: ${err?.message}*`,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearHistory = () => {
    const defaultWelcome: ChatMessage = {
      id: 'msg_welcome_' + Date.now(),
      role: 'model',
      content: `Chat history cleared. How can I assist with your personal wealth goals today?`,
      timestamp: new Date().toISOString(),
    };
    setMessages([defaultWelcome]);
    if (user) {
      localStorage.removeItem(`fintracker_chat_${user.uid}`);
      localStorage.removeItem(`arthik_chat_${user.uid}`);
    }
  };

  return (
    <div className="flex h-[calc(100vh-8.5rem)] flex-col rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {/* Top Chat Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-indigo-600 text-white shadow-sm shadow-indigo-500/20">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold text-slate-900">
                FinTracker AI Financial Advisor
              </h3>
              <span className="rounded-md bg-emerald-50 px-1.5 py-0.2 text-[10px] font-bold text-emerald-700">
                Live Gemini 3.7
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Personalized with your active monthly cashflow ({formatINR(metrics.monthlyIncome)} In / {formatINR(metrics.monthlyExpense)} Out)
            </p>
          </div>
        </div>

        <button
          onClick={handleClearHistory}
          className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
          title="Clear Conversation History"
        >
          <Trash2 className="h-3 w-3" />
          <span>Clear Chat</span>
        </button>
      </div>

      {/* Message Stream Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                  isUser
                    ? 'bg-emerald-600 text-white'
                    : 'bg-indigo-100 text-indigo-700'
                }`}
              >
                {isUser ? (
                  userProfile?.displayName ? (
                    userProfile.displayName.charAt(0).toUpperCase()
                  ) : (
                    <User className="h-4 w-4" />
                  )
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </div>

              {/* Message Bubble */}
              <div
                className={`group relative max-w-2xl rounded-2xl p-4 text-xs leading-relaxed ${
                  isUser
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-200/80 bg-slate-50/80 text-slate-800'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.content}</div>

                {/* Copy Button for model answers */}
                {!isUser && (
                  <button
                    onClick={() => handleCopy(msg.id, msg.content)}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition rounded-md bg-white/80 p-1 text-slate-500 shadow-xs hover:bg-white"
                    title="Copy response"
                  >
                    {copiedId === msg.id ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
              <Sparkles className="h-4 w-4 animate-spin" />
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-indigo-500" />
                <span>Arthik AI is analyzing financial instruments & crafting recommendations...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompt Chips */}
      {messages.length <= 2 && (
        <div className="border-t border-slate-100 px-4 py-2">
          <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 mb-1.5">
            <Sparkles className="h-3 w-3 text-indigo-500" />
            <span>Suggested Questions:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.slice(0, 4).map((q) => (
              <button
                key={q}
                onClick={() => handleSendMessage(q)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Message Input Box */}
      <div className="border-t border-slate-100 p-3 sm:p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about SIPs, New vs Old Tax Regime, 50-30-20 rule, PPF..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-hidden"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-95 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
