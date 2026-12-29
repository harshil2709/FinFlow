const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const rateLimit = require("../middleware/rateLimit");
const { registerUser, loginUser, getMe } = require("../controllers/authController");

const {
    getExpenses,
    addExpense,
    deleteExpense,
    updateExpense,
    getBudgets,
    setBudget,
    deleteBudget,
    resetDatabase,
    getStatus,
    getSubscriptions,
    addSubscription,
    deleteSubscription,
    updateSubscription,
    getGoals,
    addGoal,
    deleteGoal,
    updateGoal
} = require("../controllers/expensecontroller");

const { parsePromptToExpense, getAiAdvisorChat, scanReceipt, upload } = require("../controllers/aiController");

// Brute-force and API-cost protection
const authLimit = rateLimit({ max: 20, windowMs: 15 * 60 * 1000 });
const aiLimit = rateLimit({ max: 30, windowMs: 15 * 60 * 1000 });

// Authentication Endpoints
router.post("/auth/register", authLimit, registerUser);
router.post("/auth/login", authLimit, loginUser);
router.get("/auth/me", protect, getMe);

// AI & LLM Endpoints
router.post("/ai/parse-prompt", aiLimit, parsePromptToExpense);
router.post("/ai/advisor-chat", aiLimit, getAiAdvisorChat);
router.post("/ai/scan-receipt", aiLimit, (req, res, next) => {
  upload.single("receipt")(req, res, (err) => {
    if (err) {
      console.error("Multer upload error:", err);
      return res.status(400).json({ success: false, message: "File upload error: " + err.message });
    }
    next();
  });
}, scanReceipt);
// System Status Route
router.get("/status", getStatus);

// Transactions Routes (Protected)
router.get("/expenses", protect, getExpenses);
router.post("/expenses", protect, addExpense);
router.delete("/expenses/:id", protect, deleteExpense);
router.put("/expenses/:id", protect, updateExpense);

// Budgets Routes (Protected)
router.get("/budgets", protect, getBudgets);
router.post("/budgets", protect, setBudget);
router.delete("/budgets/:id", protect, deleteBudget);

// System Reset Route (Protected)
router.delete("/reset", protect, resetDatabase);

// Subscriptions Routes (Protected)
router.get("/subscriptions", protect, getSubscriptions);
router.post("/subscriptions", protect, addSubscription);
router.delete("/subscriptions/:id", protect, deleteSubscription);
router.put("/subscriptions/:id", protect, updateSubscription);

// Savings Goals Routes (Protected)
router.get("/goals", protect, getGoals);
router.post("/goals", protect, addGoal);
router.delete("/goals/:id", protect, deleteGoal);
router.put("/goals/:id", protect, updateGoal);

module.exports = router;