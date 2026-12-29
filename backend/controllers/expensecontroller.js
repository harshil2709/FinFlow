const Expense = require("../models/Expense");
const Budget = require("../models/Budget");
const Subscription = require("../models/Subscription");
const Goal = require("../models/Goal");
const { getIsConnected } = require("../config/db");
const { isRedisConnected, getCachedData, setCachedData, deleteCachedData } = require("../config/redis");
const { ownedBy, pick, validate, isValidId } = require("../utils/validation");
const fs = require("fs");
const path = require("path");

// Local JSON File Paths (Fallback Storage)
const DATA_DIR = path.join(__dirname, "../data");
const EXPENSES_FILE = path.join(DATA_DIR, "expenses.json");
const BUDGETS_FILE = path.join(DATA_DIR, "budgets.json");
const SUBSCRIPTIONS_FILE = path.join(DATA_DIR, "subscriptions.json");
const GOALS_FILE = path.join(DATA_DIR, "goals.json");

// Ensure data files and folders exist for JSON fallback mode
const ensureLocalDB = () => {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(EXPENSES_FILE)) {
        fs.writeFileSync(EXPENSES_FILE, JSON.stringify([]));
    }
    if (!fs.existsSync(BUDGETS_FILE)) {
        fs.writeFileSync(BUDGETS_FILE, JSON.stringify([]));
    }
    if (!fs.existsSync(SUBSCRIPTIONS_FILE)) {
        fs.writeFileSync(SUBSCRIPTIONS_FILE, JSON.stringify([]));
    }
    if (!fs.existsSync(GOALS_FILE)) {
        fs.writeFileSync(GOALS_FILE, JSON.stringify([]));
    }
};

const readLocalData = (filePath) => {
    ensureLocalDB();
    try {
        return JSON.parse(fs.readFileSync(filePath, "utf8"));
    } catch (e) {
        return [];
    }
};

const writeLocalData = (filePath, data) => {
    ensureLocalDB();
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

const EXPENSE_FIELDS = ["title", "amount", "type", "category", "date", "description"];
const SUBSCRIPTION_FIELDS = ["title", "amount", "billingCycle", "category", "nextDueDate", "status"];
const GOAL_FIELDS = ["title", "targetAmount", "currentAmount", "targetDate", "category"];

const newLocalId = () => `${Date.now()}${Math.floor(Math.random() * 1000)}`;
const badRequest = (res, message) => res.status(400).json({ success: false, message });
const notFound = (res, message) => res.status(404).json({ success: false, message });

// Log the detail on the server; never send internals to the client
const serverError = (res, error) => {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
};

// --- Transaction Controllers ---

// Helper to build per-user Redis cache key
const getExpensesCacheKey = (req) => {
    const userId = (req.user && req.user.id) ? req.user.id : "guest_user_id";
    return `expenses:${userId}`;
};

// Get all transactions
const getExpenses = async (req, res) => {
    const startTime = performance.now();
    try {
        if (getIsConnected()) {
            const { type, category, search, startDate, endDate } = req.query;
            const hasFilters = Boolean(type || category || search || startDate || endDate);
            const cacheKey = getExpensesCacheKey(req);

            // Look-aside Redis cache for unfiltered dashboard/ledger reads
            if (!hasFilters) {
                const cachedExpenses = await getCachedData(cacheKey);
                if (cachedExpenses) {
                    const latencyMs = Number((performance.now() - startTime).toFixed(2));
                    console.log(`⚡ [Redis Cache HIT] GET /api/expenses -> ${latencyMs}ms`);
                    res.set("X-Cache", "HIT");
                    return res.status(200).json({
                        success: true,
                        cached: true,
                        latencyMs,
                        count: cachedExpenses.length,
                        data: cachedExpenses
                    });
                }
            }

            let query = ownedBy(req);

            if (type) query.type = type;
            if (category) query.category = category;
            if (search) query.title = { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
            if (startDate || endDate) {
                query.date = {};
                if (startDate) query.date.$gte = new Date(startDate);
                if (endDate) query.date.$lte = new Date(endDate);
            }

            const expenses = await Expense.find(query).sort({ date: -1 });
            if (!hasFilters) {
                await setCachedData(cacheKey, expenses, 300);
            }
            const latencyMs = Number((performance.now() - startTime).toFixed(2));
            console.log(`🍃 [MongoDB Query] GET /api/expenses -> ${latencyMs}ms`);
            res.set("X-Cache", "MISS");
            res.status(200).json({
                success: true,
                cached: false,
                latencyMs,
                count: expenses.length,
                data: expenses
            });
        } else {
            // Local JSON Fallback Mode
            let data = readLocalData(EXPENSES_FILE);
            const { type, category, search, startDate, endDate } = req.query;

            if (type) {
                data = data.filter((t) => t.type === type);
            }
            if (category) {
                data = data.filter((t) => t.category === category);
            }
            if (search) {
                const queryStr = search.toLowerCase();
                data = data.filter((t) => 
                    t.title.toLowerCase().includes(queryStr) || 
                    (t.description && t.description.toLowerCase().includes(queryStr))
                );
            }
            if (startDate) {
                data = data.filter((t) => new Date(t.date) >= new Date(startDate));
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                data = data.filter((t) => new Date(t.date) <= end);
            }

            // Sort by date descending
            data.sort((a, b) => new Date(b.date) - new Date(a.date));

            res.status(200).json({
                success: true,
                count: data.length,
                data: data
            });
        }
    } catch (error) {
        serverError(res, error);
    }
};

// Add a transaction
const addExpense = async (req, res) => {
    try {
        const { title, amount, type, category, date, description } = req.body;

        if (!title || !amount || !type || !category) {
            return res.status(400).json({
                success: false,
                message: "Please provide title, amount, type, and category"
            });
        }

        const invalid = validate(pick(req.body, EXPENSE_FIELDS.filter((f) => req.body[f] !== ""))).error;
        if (invalid) return badRequest(res, invalid);

        if (getIsConnected()) {
            const newExpenseData = {
                title,
                amount,
                type,
                category,
                date: date || undefined,
                description
            };
            newExpenseData.user = ownedBy(req).user;
            const expense = await Expense.create(newExpenseData);
            await deleteCachedData(getExpensesCacheKey(req));
            res.status(201).json({
                success: true,
                data: expense
            });
        } else {
            // Local JSON Fallback Mode
            const expenses = readLocalData(EXPENSES_FILE);
            const newExpense = {
                _id: newLocalId(),
                title,
                amount: parseFloat(amount),
                type,
                category,
                date: date || new Date().toISOString(),
                description,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            expenses.push(newExpense);
            writeLocalData(EXPENSES_FILE, expenses);

            res.status(201).json({
                success: true,
                data: newExpense
            });
        }
    } catch (error) {
        serverError(res, error);
    }
};

// Delete a transaction
const deleteExpense = async (req, res) => {
    try {
        if (getIsConnected()) {
            if (!isValidId(req.params.id)) return notFound(res, "Transaction not found");
            const record = await Expense.findOneAndDelete({ _id: req.params.id, ...ownedBy(req) });
            if (!record) return notFound(res, "Transaction not found");
            await deleteCachedData(getExpensesCacheKey(req));
            res.status(200).json({ success: true, data: {} });
        } else {
            const records = readLocalData(EXPENSES_FILE);
            const remaining = records.filter((r) => r._id !== req.params.id);
            if (remaining.length === records.length) return notFound(res, "Transaction not found");
            writeLocalData(EXPENSES_FILE, remaining);
            res.status(200).json({ success: true, data: {} });
        }
    } catch (error) {
        serverError(res, error);
    }
};

// Update a transaction
const updateExpense = async (req, res) => {
    try {
        const { data: changes, error } = validate(pick(req.body, EXPENSE_FIELDS));
        if (error) return badRequest(res, error);

        if (getIsConnected()) {
            if (!isValidId(req.params.id)) return notFound(res, "Transaction not found");
            const record = await Expense.findOneAndUpdate(
                { _id: req.params.id, ...ownedBy(req) },
                changes,
                { returnDocument: "after", runValidators: true }
            );
            if (!record) return notFound(res, "Transaction not found");
            await deleteCachedData(getExpensesCacheKey(req));
            res.status(200).json({ success: true, data: record });
        } else {
            const records = readLocalData(EXPENSES_FILE);
            const index = records.findIndex((r) => r._id === req.params.id);
            if (index === -1) return notFound(res, "Transaction not found");
            records[index] = { ...records[index], ...changes, updatedAt: new Date().toISOString() };
            writeLocalData(EXPENSES_FILE, records);
            res.status(200).json({ success: true, data: records[index] });
        }
    } catch (error) {
        serverError(res, error);
    }
};

// --- Budget Controllers ---

const getBudgets = async (req, res) => {
    try {
        if (getIsConnected()) {
            let filter = ownedBy(req);
            const budgets = await Budget.find(filter);
            res.status(200).json({
                success: true,
                data: budgets
            });
        } else {
            // Local JSON Fallback Mode
            const budgets = readLocalData(BUDGETS_FILE);
            res.status(200).json({
                success: true,
                data: budgets
            });
        }
    } catch (error) {
        serverError(res, error);
    }
};

const setBudget = async (req, res) => {
    try {
        const { category, limit } = req.body;

        if (!category || limit === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide a category and a limit"
            });
        }

        const invalid = validate(pick(req.body, ["category", "limit"])).error;
        if (invalid) return badRequest(res, invalid);

        if (getIsConnected()) {
            const filter = { category, ...ownedBy(req) };
            const updateData = { ...filter, limit: Number(limit) };

            const budget = await Budget.findOneAndUpdate(
                filter,
                updateData,
                { returnDocument: "after", upsert: true, runValidators: true }
            );
            res.status(200).json({
                success: true,
                data: budget
            });
        } else {
            // Local JSON Fallback Mode
            let budgets = readLocalData(BUDGETS_FILE);
            const index = budgets.findIndex((b) => b.category === category);
            let updatedBudget;

            if (index !== -1) {
                budgets[index].limit = parseFloat(limit);
                budgets[index].updatedAt = new Date().toISOString();
                updatedBudget = budgets[index];
            } else {
                updatedBudget = {
                    _id: newLocalId(),
                    category,
                    limit: parseFloat(limit),
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };
                budgets.push(updatedBudget);
            }
            writeLocalData(BUDGETS_FILE, budgets);

            res.status(200).json({
                success: true,
                data: updatedBudget
            });
        }
    } catch (error) {
        serverError(res, error);
    }
};

const deleteBudget = async (req, res) => {
    try {
        if (getIsConnected()) {
            if (!isValidId(req.params.id)) return notFound(res, "Budget limit not found");
            const record = await Budget.findOneAndDelete({ _id: req.params.id, ...ownedBy(req) });
            if (!record) return notFound(res, "Budget limit not found");
            res.status(200).json({ success: true, data: {} });
        } else {
            const records = readLocalData(BUDGETS_FILE);
            const remaining = records.filter((r) => r._id !== req.params.id);
            if (remaining.length === records.length) return notFound(res, "Budget limit not found");
            writeLocalData(BUDGETS_FILE, remaining);
            res.status(200).json({ success: true, data: {} });
        }
    } catch (error) {
        serverError(res, error);
    }
};

const resetDatabase = async (req, res) => {
    try {
        if (getIsConnected()) {
            const owner = ownedBy(req);
            await Promise.all([Expense, Budget, Subscription, Goal].map((Model) => Model.deleteMany(owner)));
            await deleteCachedData(getExpensesCacheKey(req));
        } else {
            writeLocalData(EXPENSES_FILE, []);
            writeLocalData(BUDGETS_FILE, []);
            writeLocalData(SUBSCRIPTIONS_FILE, []);
            writeLocalData(GOALS_FILE, []);
        }
        res.status(200).json({
            success: true,
            message: "Database reset successfully"
        });
    } catch (error) {
        serverError(res, error);
    }
};

const getStatus = async (req, res) => {
    const dbActive = getIsConnected();
    const redisActive = isRedisConnected();
    let dbTypeStr = dbActive ? "MongoDB Cloud" : "Local JSON File";
    if (redisActive) {
        dbTypeStr += " + Redis Cache";
    }
    res.status(200).json({
        success: true,
        dbConnected: dbActive,
        redisConnected: redisActive,
        dbType: dbTypeStr
    });
};

// --- Subscription Controllers ---

const getSubscriptions = async (req, res) => {
    try {
        if (getIsConnected()) {
            let filter = ownedBy(req);
            const subscriptions = await Subscription.find(filter).sort({ nextDueDate: 1 });
            res.status(200).json({
                success: true,
                count: subscriptions.length,
                data: subscriptions
            });
        } else {
            const subscriptions = readLocalData(SUBSCRIPTIONS_FILE);
            subscriptions.sort((a, b) => new Date(a.nextDueDate) - new Date(b.nextDueDate));
            res.status(200).json({
                success: true,
                count: subscriptions.length,
                data: subscriptions
            });
        }
    } catch (error) {
        serverError(res, error);
    }
};

const addSubscription = async (req, res) => {
    try {
        const { title, amount, billingCycle, category, nextDueDate, status } = req.body;

        if (!title || !amount || !billingCycle || !category || !nextDueDate) {
            return res.status(400).json({
                success: false,
                message: "Please provide title, amount, billingCycle, category, and nextDueDate"
            });
        }

        const invalid = validate(pick(req.body, SUBSCRIPTION_FIELDS.filter((f) => req.body[f] !== ""))).error;
        if (invalid) return badRequest(res, invalid);

        if (getIsConnected()) {
            const subData = {
                title,
                amount,
                billingCycle,
                category,
                nextDueDate,
                status: status || "active"
            };
            subData.user = ownedBy(req).user;
            const subscription = await Subscription.create(subData);
            res.status(201).json({
                success: true,
                data: subscription
            });
        } else {
            const subscriptions = readLocalData(SUBSCRIPTIONS_FILE);
            const newSub = {
                _id: newLocalId(),
                title,
                amount: parseFloat(amount),
                billingCycle,
                category,
                nextDueDate,
                status: status || "active",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            subscriptions.push(newSub);
            writeLocalData(SUBSCRIPTIONS_FILE, subscriptions);
            res.status(201).json({
                success: true,
                data: newSub
            });
        }
    } catch (error) {
        serverError(res, error);
    }
};

const deleteSubscription = async (req, res) => {
    try {
        if (getIsConnected()) {
            if (!isValidId(req.params.id)) return notFound(res, "Subscription not found");
            const record = await Subscription.findOneAndDelete({ _id: req.params.id, ...ownedBy(req) });
            if (!record) return notFound(res, "Subscription not found");
            res.status(200).json({ success: true, data: {} });
        } else {
            const records = readLocalData(SUBSCRIPTIONS_FILE);
            const remaining = records.filter((r) => r._id !== req.params.id);
            if (remaining.length === records.length) return notFound(res, "Subscription not found");
            writeLocalData(SUBSCRIPTIONS_FILE, remaining);
            res.status(200).json({ success: true, data: {} });
        }
    } catch (error) {
        serverError(res, error);
    }
};

const updateSubscription = async (req, res) => {
    try {
        const { data: changes, error } = validate(pick(req.body, SUBSCRIPTION_FIELDS));
        if (error) return badRequest(res, error);

        if (getIsConnected()) {
            if (!isValidId(req.params.id)) return notFound(res, "Subscription not found");
            const record = await Subscription.findOneAndUpdate(
                { _id: req.params.id, ...ownedBy(req) },
                changes,
                { returnDocument: "after", runValidators: true }
            );
            if (!record) return notFound(res, "Subscription not found");
            res.status(200).json({ success: true, data: record });
        } else {
            const records = readLocalData(SUBSCRIPTIONS_FILE);
            const index = records.findIndex((r) => r._id === req.params.id);
            if (index === -1) return notFound(res, "Subscription not found");
            records[index] = { ...records[index], ...changes, updatedAt: new Date().toISOString() };
            writeLocalData(SUBSCRIPTIONS_FILE, records);
            res.status(200).json({ success: true, data: records[index] });
        }
    } catch (error) {
        serverError(res, error);
    }
};

// --- Savings Goal Controllers ---

const getGoals = async (req, res) => {
    try {
        if (getIsConnected()) {
            let filter = ownedBy(req);
            const goals = await Goal.find(filter).sort({ targetDate: 1 });
            res.status(200).json({
                success: true,
                count: goals.length,
                data: goals
            });
        } else {
            const goals = readLocalData(GOALS_FILE);
            goals.sort((a, b) => new Date(a.targetDate) - new Date(b.targetDate));
            res.status(200).json({
                success: true,
                count: goals.length,
                data: goals
            });
        }
    } catch (error) {
        serverError(res, error);
    }
};

const addGoal = async (req, res) => {
    try {
        const { title, targetAmount, currentAmount, targetDate, category } = req.body;

        if (!title || !targetAmount || !targetDate) {
            return res.status(400).json({
                success: false,
                message: "Please provide title, targetAmount, and targetDate"
            });
        }

        const invalid = validate(pick(req.body, GOAL_FIELDS.filter((f) => req.body[f] !== "" && req.body[f] !== null))).error;
        if (invalid) return badRequest(res, invalid);

        if (getIsConnected()) {
            const goalData = {
                title,
                targetAmount: parseFloat(targetAmount),
                currentAmount: currentAmount ? parseFloat(currentAmount) : 0,
                targetDate,
                category: category || "Savings"
            };
            goalData.user = ownedBy(req).user;
            const goal = await Goal.create(goalData);
            res.status(201).json({
                success: true,
                data: goal
            });
        } else {
            const goals = readLocalData(GOALS_FILE);
            const newGoal = {
                _id: newLocalId(),
                title,
                targetAmount: parseFloat(targetAmount),
                currentAmount: currentAmount ? parseFloat(currentAmount) : 0,
                targetDate,
                category: category || "Savings",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            goals.push(newGoal);
            writeLocalData(GOALS_FILE, goals);
            res.status(201).json({
                success: true,
                data: newGoal
            });
        }
    } catch (error) {
        serverError(res, error);
    }
};

const updateGoal = async (req, res) => {
    try {
        const { data: changes, error } = validate(pick(req.body, GOAL_FIELDS));
        if (error) return badRequest(res, error);

        if (getIsConnected()) {
            if (!isValidId(req.params.id)) return notFound(res, "Savings goal not found");
            const record = await Goal.findOneAndUpdate(
                { _id: req.params.id, ...ownedBy(req) },
                changes,
                { returnDocument: "after", runValidators: true }
            );
            if (!record) return notFound(res, "Savings goal not found");
            res.status(200).json({ success: true, data: record });
        } else {
            const records = readLocalData(GOALS_FILE);
            const index = records.findIndex((r) => r._id === req.params.id);
            if (index === -1) return notFound(res, "Savings goal not found");
            records[index] = { ...records[index], ...changes, updatedAt: new Date().toISOString() };
            writeLocalData(GOALS_FILE, records);
            res.status(200).json({ success: true, data: records[index] });
        }
    } catch (error) {
        serverError(res, error);
    }
};

const deleteGoal = async (req, res) => {
    try {
        if (getIsConnected()) {
            if (!isValidId(req.params.id)) return notFound(res, "Savings goal not found");
            const record = await Goal.findOneAndDelete({ _id: req.params.id, ...ownedBy(req) });
            if (!record) return notFound(res, "Savings goal not found");
            res.status(200).json({ success: true, data: {} });
        } else {
            const records = readLocalData(GOALS_FILE);
            const remaining = records.filter((r) => r._id !== req.params.id);
            if (remaining.length === records.length) return notFound(res, "Savings goal not found");
            writeLocalData(GOALS_FILE, remaining);
            res.status(200).json({ success: true, data: {} });
        }
    } catch (error) {
        serverError(res, error);
    }
};

module.exports = {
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
    updateGoal,
    deleteGoal
};