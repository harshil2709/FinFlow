// API tests with in-memory stand-ins for the models, so no database is needed: npm test
const test = require('node:test');
const assert = require('node:assert');

process.env.JWT_SECRET = 'test-secret';
process.env.GEMINI_API_KEY = '';

const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
db.getIsConnected = () => true;

const matches = (record, filter) =>
    Object.entries(filter).every(([k, v]) => (v === null ? record[k] == null : String(record[k]) === String(v)));

let nextId = 1;
for (const name of ['Expense', 'Budget', 'Subscription', 'Goal']) {
    const Model = require(`../models/${name}`);
    let rows = [];
    const list = (items) => Object.assign(Promise.resolve(items), { sort: () => Promise.resolve(items) });
    const create = (data) => {
        const row = { _id: (nextId++).toString(16).padStart(24, '0'), ...data };
        rows.push(row);
        return Promise.resolve(row);
    };
    Model.create = create;
    Model.find = (filter) => list(rows.filter((r) => matches(r, filter)));
    Model.findOneAndUpdate = async (filter, changes, options) => {
        const row = rows.find((r) => matches(r, filter));
        if (row) return Object.assign(row, changes);
        return options.upsert ? create(changes) : null;
    };
    Model.findOneAndDelete = async (filter) => {
        const row = rows.find((r) => matches(r, filter));
        rows = rows.filter((r) => r !== row);
        return row || null;
    };
    Model.deleteMany = async (filter) => {
        rows = rows.filter((r) => !matches(r, filter));
    };
}

const app = express();
app.use(express.json());
app.use((req, res, next) => { req.body = req.body || {}; next(); });
app.use('/api', require('../routes/expenseroutes'));

const tokenFor = (id) => jwt.sign({ id }, 'test-secret');
const alice = tokenFor('a'.repeat(24));
const bob = tokenFor('b'.repeat(24));

let server;
let base;
test.before(() => new Promise((resolve) => {
    server = app.listen(0, () => { base = `http://127.0.0.1:${server.address().port}/api`; resolve(); });
}));
test.after(() => server.close());

const call = async (method, path, { token, body } = {}) => {
    const res = await fetch(base + path, {
        method,
        headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
        body: body && JSON.stringify(body)
    });
    return { status: res.status, ...(await res.json()) };
};

const expense = { title: 'Lunch', amount: 100, type: 'expense', category: 'Food' };
const count = async (path, token) => (await call('GET', path, { token })).data.length;

test('users and guests only see their own records', async () => {
    await call('POST', '/expenses', { token: alice, body: expense });
    assert.strictEqual(await count('/expenses', alice), 1);
    assert.strictEqual(await count('/expenses', bob), 0);
    assert.strictEqual(await count('/expenses'), 0);
});

test("another user's record cannot be edited or deleted", async () => {
    for (const [path, body, change] of [
        ['/expenses', expense, { title: 'x' }],
        ['/subscriptions', { title: 'S', amount: 5, billingCycle: 'monthly', category: 'Other', nextDueDate: '2027-01-01' }, { status: 'paused' }],
        ['/goals', { title: 'G', targetAmount: 100, targetDate: '2027-01-01' }, { currentAmount: 5 }]
    ]) {
        const id = (await call('POST', path, { token: alice, body })).data._id;
        for (const token of [bob, undefined]) {
            assert.strictEqual((await call('PUT', `${path}/${id}`, { token, body: change })).status, 404);
            assert.strictEqual((await call('DELETE', `${path}/${id}`, { token })).status, 404);
        }
        assert.strictEqual((await call('PUT', `${path}/${id}`, { token: alice, body: change })).status, 200);
        assert.strictEqual((await call('DELETE', `${path}/${id}`, { token: alice })).status, 200);
    }
});

test('an update cannot change the owner', async () => {
    const id = (await call('POST', '/expenses', { token: alice, body: expense })).data._id;
    const res = await call('PUT', `/expenses/${id}`, { token: alice, body: { user: 'b'.repeat(24), title: 'Mine' } });
    assert.strictEqual(res.data.user, 'a'.repeat(24));
});

test('reset wipes only the caller', async () => {
    await call('POST', '/expenses', { token: bob, body: expense });
    await call('POST', '/expenses', { body: expense });
    const before = await count('/expenses', alice);
    assert.strictEqual((await call('DELETE', '/reset', { token: bob })).status, 200);
    assert.strictEqual(await count('/expenses', bob), 0);
    assert.strictEqual(await count('/expenses', alice), before);
    await call('DELETE', '/reset');
    assert.strictEqual(await count('/expenses'), 0);
    assert.strictEqual(await count('/expenses', alice), before);
});

test('a bad token is rejected instead of becoming a guest', async () => {
    assert.strictEqual((await call('GET', '/expenses', { token: 'junk' })).status, 401);
    assert.strictEqual((await call('DELETE', '/reset', { token: 'junk' })).status, 401);
});

test('invalid input is refused with a 400', async () => {
    for (const body of [{ ...expense, amount: -5 }, { ...expense, amount: 'abc' }, { ...expense, type: 'gift' }, { ...expense, title: { $ne: 1 } }, {}]) {
        assert.strictEqual((await call('POST', '/expenses', { body })).status, 400, JSON.stringify(body));
    }
    assert.strictEqual((await call('POST', '/budgets', { body: { category: 'Food', limit: -1 } })).status, 400);
    assert.strictEqual((await call('DELETE', '/expenses/not-an-id')).status, 404);
});

test('saving a budget twice updates it', async () => {
    await call('POST', '/budgets', { token: alice, body: { category: 'Food', limit: 100 } });
    await call('POST', '/budgets', { token: alice, body: { category: 'Food', limit: 200 } });
    const { data } = await call('GET', '/budgets', { token: alice });
    assert.deepStrictEqual(data.map((b) => b.limit), [200]);
});

test('the local parser reads prompts correctly', async () => {
    const parse = (prompt) => call('POST', '/ai/parse-prompt', { body: { prompt } });
    assert.strictEqual((await parse('Spent 450 on Uber today')).data.category, 'Travel');
    const amazon = (await parse('bought shoes on Amazon 999')).data;
    assert.match(amazon.title, /Amazon/);
    assert.strictEqual(amazon.category, 'Shopping');
    assert.strictEqual((await parse('business lunch 300')).data.category, 'Food');
    assert.strictEqual((await parse('Received 50000 salary')).data.type, 'income');
    assert.strictEqual((await parse('got a coffee for 80')).data.type, 'expense');
    assert.strictEqual((await parse('went shopping')).status, 422);
});
