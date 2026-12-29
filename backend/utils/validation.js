const mongoose = require("mongoose");

const EXPENSE_CATEGORIES = ['Food', 'Rent', 'Utilities', 'Entertainment', 'Travel', 'Shopping', 'Medical', 'Education', 'Other'];
const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'];

const isGuest = (req) => !req.user || !req.user.id || req.user.id === "guest_user_id";

// Every query is limited to its owner. Guests only ever see records that belong to nobody.
const ownedBy = (req) => ({ user: isGuest(req) ? null : req.user.id });

// Copy only the fields a client may set, so `user` or `_id` can never be overwritten
const pick = (source, fields) =>
    Object.fromEntries(fields.filter((f) => source[f] !== undefined).map((f) => [f, source[f]]));

const isText = (v) => typeof v === "string" && v.trim().length > 0 && v.length <= 500;
const isDate = (v) => typeof v === "string" && !Number.isNaN(Date.parse(v));
const isNumber = (v, min) => v !== null && v !== "" && typeof v !== "boolean" && Number.isFinite(Number(v)) && Number(v) >= min;

const RULES = {
    title: [isText, "Title must be text of up to 500 characters"],
    category: [isText, "Category is required"],
    description: [(v) => typeof v === "string" && v.length <= 2000, "Description is too long"],
    amount: [(v) => isNumber(v, 0.01), "Amount must be greater than zero"],
    limit: [(v) => isNumber(v, 0), "Limit must be zero or more"],
    targetAmount: [(v) => isNumber(v, 1), "Target amount must be at least 1"],
    currentAmount: [(v) => isNumber(v, 0), "Saved amount cannot be negative"],
    type: [(v) => ["income", "expense"].includes(v), "Type must be income or expense"],
    billingCycle: [(v) => ["monthly", "yearly"].includes(v), "Billing cycle must be monthly or yearly"],
    status: [(v) => ["active", "paused"].includes(v), "Status must be active or paused"],
    date: [isDate, "Date is invalid"],
    nextDueDate: [isDate, "Next due date is invalid"],
    targetDate: [isDate, "Target date is invalid"]
};

const NUMERIC = ["amount", "limit", "targetAmount", "currentAmount"];

// Returns { error } or { data } with numbers converted
const validate = (input) => {
    const data = { ...input };
    for (const [field, value] of Object.entries(data)) {
        const [ok, message] = RULES[field];
        if (!ok(value)) return { error: message };
        if (NUMERIC.includes(field)) data[field] = Number(value);
    }
    return { data };
};

const isValidId = (id) => mongoose.isValidObjectId(id);

module.exports = { EXPENSE_CATEGORIES, INCOME_CATEGORIES, isGuest, ownedBy, pick, validate, isValidId };
