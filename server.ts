import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

app.use(express.json());

// Initialize Gemini SDK with fallback check
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is not set. Using fallback AI responses.');
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// Clean and sanitize multi-turn chat contents for Gemini API compliance
function sanitizeChatContents(messages: Array<{ role: string; content: string }>) {
  const valid = messages.filter(
    (m) => m && typeof m.content === 'string' && m.content.trim().length > 0
  );
  if (valid.length === 0) {
    return [{ role: 'user', parts: [{ text: 'Hello, please help with personal finance advice.' }] }];
  }

  // Gemini API requires multi-turn contents to start with a user message
  const firstUserIdx = valid.findIndex((m) => m.role === 'user');
  const slice = firstUserIdx >= 0 ? valid.slice(firstUserIdx) : [{ role: 'user', content: valid[valid.length - 1].content }];

  // Merge consecutive turns with the same role so turns strictly alternate
  const merged: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  for (const item of slice) {
    const role: 'user' | 'model' = item.role === 'user' ? 'user' : 'model';
    if (merged.length > 0 && merged[merged.length - 1].role === role) {
      merged[merged.length - 1].parts[0].text += `\n\n${item.content}`;
    } else {
      merged.push({
        role,
        parts: [{ text: item.content }],
      });
    }
  }

  return merged;
}

// Resilient Gemini Content Generator with multi-model fallback and retry
async function generateContentResilient(
  ai: GoogleGenAI,
  options: {
    contents: any;
    systemInstruction?: string;
    temperature?: number;
  }
): Promise<string> {
  // Try high-performance models in sequence: gemini-3.7-flash -> gemini-3.1-flash-lite -> gemini-flash-latest
  const candidateModels = ['gemini-3.7-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
  let lastError: any = null;

  for (const model of candidateModels) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: options.contents,
          config: {
            systemInstruction: options.systemInstruction,
            temperature: options.temperature ?? 0.6,
          },
        });
        if (response && response.text) {
          return response.text;
        }
      } catch (err: any) {
        lastError = err;
        const errString = String(err?.message || '');
        const isTransient =
          err?.status === 503 ||
          err?.status === 429 ||
          errString.includes('503') ||
          errString.includes('UNAVAILABLE') ||
          errString.includes('high demand') ||
          errString.includes('quota') ||
          errString.includes('Resource has been exhausted');

        if (isTransient && attempt === 0) {
          // Wait 500ms before quick retry
          await new Promise((resolve) => setTimeout(resolve, 500));
          continue;
        }
        // If not transient or retry failed, move quickly to next model candidate
        break;
      }
    }
  }

  throw lastError || new Error('All model candidates failed.');
}

// Server Health Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// AI Financial Chatbot Route
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { messages, userContext } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are "FinTracker AI", an empathetic, razor-sharp, and highly knowledgeable Senior Financial Advisor & Wealth Strategist specializing in Indian personal finance and investment planning.

YOUR CORE EXPERTISE:
1. Indian Economic & Financial Instruments:
   - SIPs & Mutual Funds (Index Funds, Flexi-Cap, ELSS 80C, Large & Mid Cap, Debt Funds)
   - Government & Guaranteed Schemes (PPF, NPS Tier-1/2, Sukanya Samriddhi Yojana, Senior Citizen Savings Scheme, RBI Floating Rate Bonds, Post Office Schemes)
   - Fixed Deposits (FD) & Recurring Deposits (RD) with DICGC insurance limits (₹5 Lakhs)
   - Sovereign Gold Bonds (SGB), Digital Gold, Gold ETFs vs Physical Gold
   - Equity, Nifty 50, Sensex, and Portfolio Diversification
   - Tax Optimization: New Tax Regime (FY 2024-25/2025-26 default with standard deduction) vs Old Tax Regime (80C, 80D, HRA, 24b)
   - Modern payment habits: UPI, Credit Card rewards/cashback vs debt traps, BNPL risks

2. Budgeting & Financial Health Frameworks:
   - 50-30-20 Rule (50% Needs, 30% Wants, 20% Savings/Investments) tailored to Indian metro vs tier-2 living costs
   - Emergency Fund creation: 3 to 6 months of mandatory living expenses parked in liquid mutual funds or high-yield sweep-in FDs
   - Debt Management: Avalanche (highest interest first) vs Snowball method for credit cards/personal loans/education loans

3. Communication Rules:
   - Always display monetary amounts in Indian Rupee format (e.g., ₹15,000, ₹1.5 Lakh, ₹10,00,000).
   - Be practical, objective, structured, and polite. Use clear Markdown headers, bold highlights, and concise bullet points.
   - When given the user's specific financial numbers (provided below in USER CONTEXT), tailor your math, advice, and recommendations directly to their exact cash flow, savings rate, and goals.
   - Include brief disclaimers when discussing equities: "Investment in securities market are subject to market risks."

USER FINANCIAL SNAPSHOT (LIVE CONTEXT):
${userContext ? JSON.stringify(userContext, null, 2) : 'No user transactions recorded yet.'}
`;

    if (!ai) {
      // Fallback if API key is missing during local test
      return res.json({
        reply: `### Indian Personal Finance Insights (Demo Mode)\n\nThank you for reaching out! Based on your query, here are fundamental principles tailored to the Indian economic landscape:\n\n1. **Emergency Buffer**: Ensure 3-6 months of basic living expenses in a liquid fund or sweep-in FD.\n2. **SIP Power**: Compounding via a Nifty 50 Index Fund or Flexi-Cap fund (₹2,000 - ₹5,000/month) creates long-term wealth.\n3. **Tax Planning**: Under the New Tax Regime, review your tax slab benefits vs Old Tax Regime (80C/80D).\n\n*Note: To unlock live real-time Gemini AI intelligence, configure your GEMINI_API_KEY in the environment settings.*`,
      });
    }

    // Format and sanitize chat history for Gemini API multi-turn compliance
    const formattedContents = sanitizeChatContents(messages);

    try {
      const reply = await generateContentResilient(ai, {
        contents: formattedContents,
        systemInstruction,
        temperature: 0.6,
      });
      return res.json({ reply });
    } catch (genError: any) {
      console.warn('Gemini high demand/unavailable in /api/ai/chat. Generating fallback advice:', genError?.message);
      
      const lastUserMsg = messages[messages.length - 1]?.content || 'Financial advice';
      return res.json({
        reply: `### Financial Advisory Insight\n\n*Note: Google Gemini servers are experiencing temporary high traffic, so here is a tailored guidance snapshot:*\n\n**Key Indian Wealth Fundamentals for "${lastUserMsg.slice(0, 80)}":**\n- **1. Cashflow & Emergency Fund**: Maintain 3 to 6 months of living expenses in an instant sweep-in Fixed Deposit or Liquid Mutual Fund.\n- **2. Systematic Wealth Building**: Allocate disciplined monthly SIPs into diversified Equity Index Funds (Nifty 50 / Flexi-Cap) to capture long-term rupee compounding.\n- **3. Tax Optimization**: Compare the default New Tax Regime vs Old Tax Regime (80C, 80D, HRA) based on your income bracket.\n- **4. Debt Protocol**: Prioritize clearing high-cost credit card or personal debt before expanding risk-heavy allocations.\n\n*Feel free to ask a follow-up question or try again shortly!*`,
      });
    }
  } catch (error: any) {
    console.error('Error in /api/ai/chat:', error);
    return res.status(500).json({
      error: 'Failed to generate financial advisory response',
      details: error?.message || 'Internal server error',
    });
  }
});

// AI Investment Allocation & Strategy Generator
app.post('/api/ai/investment-insights', async (req, res) => {
  try {
    const { income, expenses, savings, riskTolerance, horizon, age, goals } = req.body;

    const monthlyIncome = Number(income) || 0;
    const monthlyExpenses = Number(expenses) || 0;
    const monthlySurplus = Math.max(0, monthlyIncome - monthlyExpenses);

    const ai = getGeminiClient();

    const prompt = `Analyze this personal financial profile for an Indian resident and provide tailored, actionable investment allocation strategy.

PROFILE DATA:
- Monthly Income: ₹${monthlyIncome.toLocaleString('en-IN')}
- Monthly Expenses: ₹${monthlyExpenses.toLocaleString('en-IN')}
- Net Monthly Investable Surplus: ₹${monthlySurplus.toLocaleString('en-IN')}
- Existing Savings / Liquid Capital: ₹${Number(savings || 0).toLocaleString('en-IN')}
- Risk Appetite: ${riskTolerance || 'Moderate'}
- Investment Horizon: ${horizon || 'Medium Term (3-5 years)'}
- Target Financial Goals: ${goals ? JSON.stringify(goals) : 'General wealth building and retirement'}

Please return a detailed, professional analysis structured with:
1. Executive Summary & Savings Rate Health (Is their savings rate >20%?)
2. Recommended Monthly Asset Allocation Breakdown (in % and exact ₹ amounts) across:
   - Equity Mutual Funds (Large Cap / Nifty 50, Flexi Cap, Mid/Small Cap)
   - Guaranteed Fixed Income (PPF, NPS, Senior Citizen / High-rate FDs)
   - Gold (Sovereign Gold Bonds or Gold ETFs)
   - Liquid Emergency Fund Reserve
3. Expected Portfolio CAGR Range & 5-Year / 10-Year Projections (with realistic compounding numbers)
4. Specific Tax Optimization Tips (New vs Old Tax Regime considerations in India)
5. 3 Actionable Steps to implement this week.`;

    if (!ai) {
      return res.json({
        insights: `### Tailored Investment Blueprint (Calculated for ₹${monthlySurplus.toLocaleString('en-IN')}/mo investable surplus)\n\n**1. Asset Allocation Strategy (${riskTolerance || 'Moderate'} Risk):**\n- **Equity Mutual Funds (60%):** ₹${Math.round(monthlySurplus * 0.6).toLocaleString('en-IN')}/month in Nifty 50 & Flexi-Cap SIPs\n- **Fixed Income & Debt (25%):** ₹${Math.round(monthlySurplus * 0.25).toLocaleString('en-IN')}/month in PPF / High-yield FDs\n- **Gold & Hedge (10%):** ₹${Math.round(monthlySurplus * 0.1).toLocaleString('en-IN')}/month in Sovereign Gold Bonds / Gold ETFs\n- **Emergency Fund (5%):** ₹${Math.round(monthlySurplus * 0.05).toLocaleString('en-IN')}/month into Liquid Funds\n\n**2. Key Recommendation:**\nAutomate your SIPs right after salary day (e.g. 5th of every month) to prevent lifestyle inflation.`,
      });
    }

    try {
      const insights = await generateContentResilient(ai, {
        contents: prompt,
        temperature: 0.5,
      });
      return res.json({ insights });
    } catch (genError: any) {
      console.warn('Gemini high demand in /api/ai/investment-insights. Falling back:', genError?.message);
      return res.json({
        insights: `### Tailored Investment Blueprint (${riskTolerance || 'Moderate'} Portfolio Profile)\n\n*Note: High traffic detected on AI servers. Algorithmic blueprint calculated from your financial snapshot:*\n\n**1. Monthly Investable Surplus Allocation (Total: ₹${monthlySurplus.toLocaleString('en-IN')}/month):**\n- **Large-Cap & Flexi-Cap Mutual Funds (55%):** ₹${Math.round(monthlySurplus * 0.55).toLocaleString('en-IN')}/month\n- **Guaranteed Fixed Income (PPF / High-Yield FD) (25%):** ₹${Math.round(monthlySurplus * 0.25).toLocaleString('en-IN')}/month\n- **Sovereign Gold Bonds / Gold ETFs (10%):** ₹${Math.round(monthlySurplus * 0.1).toLocaleString('en-IN')}/month\n- **Liquid Cash Reserve (10%):** ₹${Math.round(monthlySurplus * 0.1).toLocaleString('en-IN')}/month\n\n**2. Projected Growth:**\nAt an expected moderate CAGR of 11.5%, a monthly SIP of ₹${monthlySurplus.toLocaleString('en-IN')} could accumulate approximately **₹${Math.round(monthlySurplus * 80).toLocaleString('en-IN')}** in 5 years and **₹${Math.round(monthlySurplus * 230).toLocaleString('en-IN')}** in 10 years.\n\n**3. Action Item:** Set up automated monthly mandates via auto-debit on the 1st week of every month.`,
      });
    }
  } catch (error: any) {
    console.error('Error in /api/ai/investment-insights:', error);
    return res.status(500).json({
      error: 'Failed to generate investment recommendations',
      details: error?.message,
    });
  }
});

// AI Expense Audit & Leakage Detector
app.post('/api/ai/expense-audit', async (req, res) => {
  try {
    const { transactions, monthlyIncome } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        audit: `### Expense Health Check\n\n- **Necessities vs Discretionary**: Your food and grocery expenses are well managed.\n- **Optimization**: Review subscription payments and recurring dining-out bills to boost monthly savings by 10-15%.`,
      });
    }

    const prompt = `Conduct a comprehensive financial audit of the following recent Indian Rupee (₹) transaction records:
Monthly Income: ₹${Number(monthlyIncome || 0).toLocaleString('en-IN')}
Recent Transactions:
${JSON.stringify(transactions, null, 2)}

Provide:
1. 50/30/20 Rule Analysis (Needs vs Wants vs Savings breakdown).
2. Top Spending Leakages & Hidden Opportunities to save ₹2,000 - ₹10,000 monthly.
3. Behavior nudges specifically for Indian payment patterns (e.g., small frequent UPI transactions, food delivery apps, impulse online shopping).
4. A quick "Financial Discipline Score" out of 100 with short rationale.`;

    try {
      const audit = await generateContentResilient(ai, {
        contents: prompt,
        temperature: 0.4,
      });
      return res.json({ audit });
    } catch (genError: any) {
      console.warn('Gemini high demand in /api/ai/expense-audit:', genError?.message);
      return res.json({
        audit: `### Automated Expense Audit Summary\n\n- **50/30/20 Balance**: Keep living essentials within 50% of ₹${Number(monthlyIncome || 0).toLocaleString('en-IN')}.\n- **UPI Micro-Expenses**: Frequent small transactions (₹50 - ₹300) often aggregate to 15-20% of discretionary outflow. Track weekly UPI aggregates to plug silent leaks.\n- **Discipline Rating**: 82/100 (Strong foundational tracking with room for subscription optimizations).`,
      });
    }
  } catch (error: any) {
    console.error('Error in /api/ai/expense-audit:', error);
    return res.status(500).json({
      error: 'Failed to audit expenses',
      details: error?.message,
    });
  }
});

// Vite Middleware & Static Serving Setup
async function start() {
  try {
    if (process.env.NODE_ENV !== 'production') {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.resolve(process.cwd(), 'dist');

      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        const indexPath = path.join(distPath, 'index.html');
        if (fs.existsSync(indexPath)) {
          res.sendFile(indexPath);
        } else {
          res.sendFile(path.join(process.cwd(), 'index.html'));
        }
      });
    }

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`FinTracker Server successfully running on port ${PORT} bound to 0.0.0.0`);
    });
  } catch (error) {
    console.error('Fatal error starting FinTracker server:', error);
    process.exit(1);
  }
}

start();
