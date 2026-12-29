const { GoogleGenAI } = require('@google/genai');
const multer = require('multer');
const { EXPENSE_CATEGORIES, INCOME_CATEGORIES } = require('../utils/validation');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const allowed = /^(image\/|application\/pdf$)/.test(file.mimetype);
    cb(allowed ? null : new Error('Only images and PDF files are allowed'), allowed);
  }
});

// Latest stable Gemini Flash model (configurable via environment variable)
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';

// Keywords are matched as whole words, so "business" is not "bus" and "Amazon" keeps its "on"
const word = (list) => new RegExp(`\\b(?:${list})(?:s|es)?\\b`, 'i');

const EXPENSE_KEYWORDS = [
  ['Food', word('food|dinner|lunch|breakfast|swiggy|zomato|burger|pizza|restaurant|coffee|cafe|grocery|groceries')],
  ['Rent', word('rent|flat|house|pg|deposit')],
  ['Utilities', word('electricity|water|wifi|bill|recharge|phone|internet|gas')],
  ['Entertainment', word('movie|netflix|spotify|game|cinema|show|party')],
  ['Travel', word('uber|ola|cab|flight|train|bus|petrol|fuel|travel|taxi')],
  ['Shopping', word('cloth|clothes|dress|amazon|flipkart|mall|shoe|shopping')],
  ['Medical', word('hospital|doctor|medicine|pharmacy|health|clinic')],
  ['Education', word('fee|course|book|tuition|school|college|education')]
];
const INCOME_KEYWORDS = [
  ['Freelance', word('freelance|client|project')],
  ['Investment', word('dividend|stock|crypto|interest|investment')],
  ['Gift', word('gift')]
];
const INCOME_WORDS = word('earned|received|salary|income|freelance|credited|got paid|got salary|got a gift|dividend');

// Helper: Intelligent Natural Language Parser (Regex + NLP fallback)
const parsePromptLocally = (text) => {
  // Extract numbers (amount). No number means nothing to log.
  const numberMatch = text.match(/(\d+(?:,\d+)*(?:\.\d+)?)/);
  const amount = numberMatch ? parseFloat(numberMatch[1].replace(/,/g, '')) : 0;

  const type = INCOME_WORDS.test(text) ? 'income' : 'expense';
  const match = (type === 'income' ? INCOME_KEYWORDS : EXPENSE_KEYWORDS).find(([, re]) => re.test(text));
  const category = match ? match[0] : type === 'income' ? 'Salary' : 'Other';

  // Extract clean title
  let title = text
    .replace(/\b(?:spent|paid|bought|earned|got|credited|received|for|on|rs|inr)\b\.?/gi, '')
    .replace(/[₹$]|\d+(?:,\d+)*(?:\.\d+)?/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (title.length < 2) {
    title = `${category} ${type === 'income' ? 'Income' : 'Expense'}`;
  } else {
    title = title.charAt(0).toUpperCase() + title.slice(1);
  }

  return { title, amount, type, category, date: new Date().toISOString().split('T')[0] };
};

// Keep model output inside the values the app understands
const safeCategory = (category, type) => {
  const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return list.includes(category) ? category : 'Other';
};

// 1. Natural Language Prompt -> Structured Expense Data
const parsePromptToExpense = async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== 'string' || prompt.length > 500) {
      return res.status(400).json({ success: false, message: 'Prompt text is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: `Extract financial transaction data from this text: "${prompt}". Return valid JSON matching schema: { "title": string, "amount": number, "type": "expense" | "income", "category": string }. Categories allowed for expense: [Food, Rent, Utilities, Entertainment, Travel, Shopping, Medical, Education, Other]. Categories allowed for income: [Salary, Freelance, Investment, Gift, Other].`,
          config: { responseMimeType: 'application/json' }
        });

        if (response && response.text) {
          const parsed = JSON.parse(response.text);
          const amount = Number(parsed.amount);
          const type = parsed.type === 'income' ? 'income' : 'expense';
          if (amount > 0) {
            return res.status(200).json({
              success: true,
              source: 'gemini-llm',
              data: {
                title: parsed.title || 'Parsed Transaction',
                amount,
                type,
                category: safeCategory(parsed.category, type),
                date: new Date().toISOString().split('T')[0]
              }
            });
          }
        }
      } catch (llmErr) {
        console.warn('⚠️ LLM API call failed, falling back to local NLP parser:', llmErr.message);
      }
    }

    // Fallback: Smart Local Natural Language Parser
    const fallbackData = parsePromptLocally(prompt);
    if (!fallbackData.amount) {
      return res.status(422).json({ success: false, message: 'Include an amount, e.g. "Spent 450 on Uber"' });
    }
    return res.status(200).json({
      success: true,
      source: 'smart-nlp-parser',
      data: fallbackData
    });
  } catch (error) {
    console.error('AI Parser Error:', error);
    res.status(500).json({ success: false, message: 'Failed to parse prompt' });
  }
};

// 2. Interactive AI Financial Advisor Chat
const getAiAdvisorChat = async (req, res) => {
  try {
    const { query, summaryStats } = req.body;
    if (typeof query !== 'string' || !query.trim() || query.length > 1000) {
      return res.status(400).json({ success: false, message: 'Query is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const systemPrompt = `You are FinFlow AI, an expert financial coach. Context: Net Balance: ${summaryStats?.balance || 0}, Total Income: ${summaryStats?.income || 0}, Total Expenses: ${summaryStats?.expenses || 0}. User Question: "${query}". Provide 3 short, actionable, friendly bullet points advising the user.`;

        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: systemPrompt
        });

        if (response && response.text) {
          return res.status(200).json({
            success: true,
            source: 'gemini-llm',
            answer: response.text
          });
        }
      } catch (err) {
        console.warn('⚠️ Gemini Chat API failed, returning fallback advice:', err.message);
      }
    }

    // Fallback Smart Rule-based Financial Advice
    let answer = `• Try allocating at least 20% of your net income towards your Savings Goals.\n• Keep category spending on non-essentials (Entertainment, Shopping) below 30% of total expenses.\n• Set up a 3-month Emergency Fund reserve in FinFlow Goals.`;
    
    if (query.toLowerCase().includes('save') || query.toLowerCase().includes('saving')) {
      answer = `• Track your daily expenses in the FinFlow Transaction log to identify micro-spending leaks.\n• Set category budget limits for Food and Shopping to receive automated warnings.\n• Use the FinFlow Horizon tab to model 8% compound SIP growth on your savings!`;
    }

    return res.status(200).json({
      success: true,
      source: 'smart-rules-engine',
      answer
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'AI Chat Error' });
  }
};
let GoogleGenerativeAI;
try {
  GoogleGenerativeAI = require('@google/generative-ai').GoogleGenerativeAI;
} catch (e) {
  // Fallback if generative-ai is not installed yet
}

// 3. Multimodal Receipt OCR Scanner (Gemini Vision)
const scanReceipt = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Receipt image is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const base64Image = req.file.buffer.toString('base64');
        const mimeType = req.file.mimetype || 'image/jpeg';
        let responseText = '';

        if (GoogleGenerativeAI) {
          const genAI = new GoogleGenerativeAI(apiKey);
          const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
          const imagePart = { inlineData: { data: base64Image, mimeType } };
          const prompt = 'Extract transaction data from this receipt image. Return ONLY a valid JSON object matching schema: { "title": "Merchant/Store Name", "amount": 0.00, "category": "Food/Rent/Utilities/Entertainment/Travel/Shopping/Medical/Education/Other", "date": "YYYY-MM-DD", "type": "expense" }.';
          
          const result = await model.generateContent([prompt, imagePart]);
          responseText = result.response.text();
        } else if (GoogleGenAI) {
          const ai = new GoogleGenAI({ apiKey });
          const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
              {
                role: 'user',
                parts: [
                  { inlineData: { data: base64Image, mimeType } },
                  { text: 'Extract transaction data from this receipt image. Return ONLY valid JSON schema: { "title": string, "amount": number, "type": "expense", "category": string, "date": "YYYY-MM-DD" }.' }
                ]
              }
            ],
            config: { responseMimeType: 'application/json' }
          });
          responseText = typeof response.text === 'function' ? response.text() : (response.text || response?.candidates?.[0]?.content?.parts?.[0]?.text || '');
        }

        if (responseText) {
          const cleanJson = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
          const parsed = JSON.parse(cleanJson);
          return res.status(200).json({
            success: true,
            source: 'gemini-vision',
            data: {
              title: parsed.title || 'Receipt Expense',
              amount: Number(parsed.amount) || 0,
              type: 'expense',
              category: safeCategory(parsed.category, 'expense'),
              date: parsed.date || new Date().toISOString().split('T')[0]
            }
          });
        }
      } catch (llmErr) {
        console.warn('⚠️ Gemini Vision API call failed:', llmErr.message);
        return res.status(400).json({
          success: false,
          message: `Gemini API Error: ${llmErr.message || 'Invalid API Key or payload'}`
        });
      }
    }

    return res.status(503).json({
      success: false,
      message: 'Receipt scanning is not configured on this server. Please add the transaction manually.'
    });
  } catch (error) {
    console.error('Receipt Scan Error:', error);
    res.status(500).json({ success: false, message: 'Failed to scan receipt' });
  }
};
module.exports = {
  parsePromptToExpense,
  getAiAdvisorChat,
  scanReceipt,
  upload
};
