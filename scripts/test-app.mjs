import assert from 'node:assert/strict';
import { handleRequest } from '../lib/app.js';
import { DEFAULT_BANK } from '../lib/db.js';
import { BOOK, PAGES } from '../lib/generated.js';

function createMemoryStore() {
  const users = [];
  const orders = [];
  let bank = { ...DEFAULT_BANK };
  const nowIso = () => new Date().toISOString().replace('T', ' ').slice(0, 19);

  return {
    async findUserByEmail(email) {
      return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
    },
    async findUserById(id) {
      return users.find((u) => u.id === id) || null;
    },
    async createUser({ id, email, name, passwordHash }) {
      if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
        const err = new Error('UNIQUE constraint failed: users.email');
        err.code = '23505';
        throw err;
      }
      users.push({ id, email, name, password_hash: passwordHash, created_at: nowIso() });
    },
    async getBank() {
      return { ...bank };
    },
    async setBank(b) {
      bank = { ...b };
    },
    async getLatestOrderForUser(userId) {
      const rank = { approved: 0, pending: 1, rejected: 2 };
      const rows = orders
        .filter((o) => o.user_id === userId)
        .sort((a, b) => (rank[a.status] ?? 9) - (rank[b.status] ?? 9) || b.created_at.localeCompare(a.created_at));
      return rows[0] ? { ...rows[0] } : null;
    },
    async hasApprovedOrder(userId) {
      return orders.some((o) => o.user_id === userId && o.status === 'approved');
    },
    async hasActiveOrder(userId) {
      return orders.some((o) => o.user_id === userId && (o.status === 'pending' || o.status === 'approved'));
    },
    async createOrder({ id, userId, email, sender, transferRef, amount }) {
      if (amount !== 250000) throw new Error('CHECK constraint failed: amount');
      if (orders.some((o) => o.transfer_ref === transferRef)) {
        const err = new Error('UNIQUE constraint failed: orders.transfer_ref');
        err.code = '23505';
        throw err;
      }
      if (orders.some((o) => o.user_id === userId && (o.status === 'pending' || o.status === 'approved'))) {
        const err = new Error('UNIQUE constraint failed: orders_one_active');
        err.code = '23505';
        throw err;
      }
      orders.push({
        id,
        user_id: userId,
        email,
        sender,
        transfer_ref: transferRef,
        amount,
        status: 'pending',
        created_at: nowIso(),
        decided_at: null,
        decided_by: null,
        decision_note: '',
      });
    },
    async listOrders(limit = 300) {
      const rank = { pending: 0, approved: 1, rejected: 2 };
      return [...orders]
        .sort((a, b) => (rank[a.status] ?? 9) - (rank[b.status] ?? 9) || b.created_at.localeCompare(a.created_at))
        .slice(0, limit);
    },
    async getOrderCounts() {
      const counts = {};
      for (const o of orders) counts[o.status] = (counts[o.status] || 0) + 1;
      return counts;
    },
    async decideOrder({ id, status, decidedBy, note }) {
      const o = orders.find((x) => x.id === id && x.status === 'pending');
      if (!o) return false;
      o.status = status;
      o.decided_at = nowIso();
      o.decided_by = decidedBy;
      o.decision_note = note;
      return true;
    },
  };
}

const store = createMemoryStore();
const base = 'https://parenting-digest-app.vercel.app';
const env = {
  SESSION_SECRET: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
  ADMIN_EMAIL: 'favorleneg05@gmail.com',
};

function extractCookie(res) {
  const raw = res.headers.get('set-cookie');
  return raw ? raw.split(';')[0] : '';
}

async function req(path, { cookie = '', method = 'GET', body, origin = base, headers: extra = {}, storeOverride, envOverride } = {}) {
  const headers = { ...extra };
  if (cookie) headers.Cookie = cookie;
  let payload;
  if (method === 'POST') {
    if (!Object.keys(headers).some((k) => k.toLowerCase() === 'content-type')) {
      headers['Content-Type'] = 'application/json';
    }
    if (!Object.keys(headers).some((k) => k.toLowerCase() === 'origin')) {
      headers.Origin = origin;
    }
    payload = typeof body === 'string' ? body : body !== undefined ? JSON.stringify(body) : undefined;
  }
  return handleRequest(new Request(base + path, { method, headers, body: payload }), {
    store: storeOverride || store,
    env: envOverride ? { ...env, ...envOverride } : env,
    book: BOOK,
    pages: PAGES,
  });
}

// 1. Public landing, rewrite path resolution, HEAD, 404, CSP, cover caching
let r = await req('/');
assert.equal(r.status, 200);
assert(r.headers.get('Content-Security-Policy')?.includes("default-src 'self'"));
let html = await r.text();
assert(html.includes('₦2,500'));
assert(!html.includes('8060541643'));
assert(!html.includes('bookdata'));

r = await req('/api/index?__path=cover.webp', { method: 'HEAD' });
assert.equal(r.status, 200);
assert.equal(r.headers.get('Content-Type'), 'image/webp');
assert(r.headers.get('Cache-Control')?.includes('public'));

r = await req('/', { method: 'HEAD' });
assert.equal(r.status, 200);
assert.equal(await r.text(), '');

r = await req('/nonexistent');
assert.equal(r.status, 404);

// 2. Protected routes when logged out
r = await req('/reader');
assert.equal(r.status, 303);
assert.equal(r.headers.get('Location'), '/login?return_to=%2Freader');
r = await req('/download');
assert.equal(r.status, 303);
assert.equal(r.headers.get('Location'), '/login?return_to=%2Fdownload');
assert.equal((await req('/api/guide/page/1')).status, 401);
assert.equal((await req('/api/guide/offline-shell')).status, 401);
assert.equal((await req('/api/account/status')).status, 401);

r = await req('/admin');
assert.equal(r.status, 401);
assert.equal(r.headers.get('X-Robots-Tag'), 'noindex, nofollow');

r = await req('/login');
assert.equal(r.status, 200);
assert.equal(r.headers.get('X-Robots-Tag'), 'noindex, nofollow');

// 3. Signup, validation, duplicate email, login, wrong password, tampered cookie, logout
assert.equal(
  (await req('/api/auth/signup', { method: 'POST', body: { email: 'bad', password: 'password123' } })).status,
  400,
);
assert.equal(
  (await req('/api/auth/signup', { method: 'POST', body: { email: 'buyer1@example.test', password: 'short' } })).status,
  400,
);
r = await req('/api/auth/signup', {
  method: 'POST',
  body: { name: 'Buyer One', email: 'buyer1@example.test', password: 'password123' },
});
assert.equal(r.status, 201);
const buyer1Cookie = extractCookie(r);
assert(buyer1Cookie.startsWith('pd_session='));

// Duplicate signup -> 409
assert.equal(
  (await req('/api/auth/signup', { method: 'POST', body: { email: 'BUYER1@example.test', password: 'password123' } })).status,
  409,
);

// Wrong password -> 401
assert.equal(
  (await req('/api/auth/login', { method: 'POST', body: { email: 'buyer1@example.test', password: 'wrongpassword' } })).status,
  401,
);

// Valid login -> 200
r = await req('/api/auth/login', {
  method: 'POST',
  body: { email: 'buyer1@example.test', password: 'password123', return_to: 'https://evil.test' },
});
assert.equal(r.status, 200);
assert.equal((await r.json()).redirect, '/account'); // open redirect blocked

// Tampered cookie rejected
assert.equal((await req('/api/guide/page/1', { cookie: buyer1Cookie + 'x' })).status, 401);

// Logout clears cookie
r = await req('/api/auth/logout', { method: 'POST', cookie: buyer1Cookie, body: {} });
assert.equal(r.status, 200);
assert(r.headers.get('set-cookie')?.includes('Max-Age=0'));

// 4. Account bank details, CSRF, malformed JSON, orders, duplicate refs
r = await req('/account', { cookie: buyer1Cookie });
assert.equal(r.status, 200);
assert.equal(r.headers.get('X-Robots-Tag'), 'noindex, nofollow');
assert((await r.text()).includes('8060541643'));

assert.equal(
  (await req('/api/orders', { method: 'POST', cookie: buyer1Cookie, body: { sender: 'Buyer', reference: 'REF-001' }, origin: 'https://evil.test' })).status,
  403,
);
assert.equal((await req('/api/orders', { method: 'POST', cookie: buyer1Cookie, body: 'null' })).status, 400);
assert.equal((await req('/api/orders', { method: 'POST', cookie: buyer1Cookie, body: '[]' })).status, 400);

r = await req('/api/orders', { method: 'POST', cookie: buyer1Cookie, body: { sender: 'Buyer One', reference: 'TEST-REF-123' } });
assert.equal(r.status, 201);
const order1Id = (await r.json()).id;

// Pending buyer status API & auto-polling on /account; /download and offline-shell stay locked
r = await req('/api/account/status', { cookie: buyer1Cookie });
assert.equal(r.status, 200);
assert.deepEqual(await r.json(), { approved: false, status: 'pending' });
r = await req('/account', { cookie: buyer1Cookie });
assert.equal(r.status, 200);
assert((await r.text()).includes('/api/account/status'));
r = await req('/download', { cookie: buyer1Cookie });
assert.equal(r.status, 303);
assert.equal(r.headers.get('Location'), '/account');
assert.equal((await req('/api/guide/offline-shell', { cookie: buyer1Cookie })).status, 403);

// Second buyer signup & duplicate ref check
r = await req('/api/auth/signup', { method: 'POST', body: { email: 'buyer2@example.test', password: 'password123' } });
assert.equal(r.status, 201);
const buyer2Cookie = extractCookie(r);

assert.equal((await req('/api/orders', { method: 'POST', cookie: buyer2Cookie, body: { sender: 'Buyer Two', reference: 'TEST-REF-123' } })).status, 409);
assert.equal((await req('/api/orders', { method: 'POST', cookie: buyer1Cookie, body: { sender: 'Buyer One', reference: 'TEST-REF-2' } })).status, 409);

// DB outage returns 503 (not 409)
const origErr = console.error;
console.error = () => {};
try {
  const brokenStore = {
    ...store,
    async hasApprovedOrder() { return false; },
    async hasActiveOrder() { return false; },
    async createOrder() { throw new Error('Neon connection refused'); },
  };
  r = await req('/api/orders', {
    method: 'POST',
    cookie: buyer2Cookie,
    body: { sender: 'Buyer Two', reference: 'OUTAGE-REF-1' },
    storeOverride: brokenStore,
  });
  assert.equal(r.status, 503);
} finally {
  console.error = origErr;
}

// 5. Admin signup, review, approval, isolation, rejection & resubmit, bank settings
assert.equal((await req('/admin', { cookie: buyer1Cookie })).status, 403);
assert.equal((await req('/api/admin/decision', { method: 'POST', cookie: buyer1Cookie, body: { id: order1Id, status: 'approved' } })).status, 403);

r = await req('/api/auth/signup', { method: 'POST', body: { email: 'favorleneg05@gmail.com', password: 'adminpassword123' } });
assert.equal(r.status, 201);
const adminCookie = extractCookie(r);

r = await req('/admin', { cookie: adminCookie });
assert.equal(r.status, 200);
assert((await r.text()).includes('TEST-REF-123'));

r = await req('/api/admin/decision', { method: 'POST', cookie: adminCookie, body: { id: order1Id, status: 'approved' } });
assert.equal(r.status, 200);

r = await req('/api/guide/page/2', { cookie: buyer1Cookie });
assert.equal(r.status, 200);
assert(r.headers.get('Cache-Control')?.includes('no-store'));
assert.equal((await req('/api/guide/page/2', { cookie: buyer2Cookie })).status, 403);

r = await req('/reader', { cookie: buyer1Cookie });
assert.equal(r.status, 200);
assert.equal(r.headers.get('X-Robots-Tag'), 'noindex, nofollow');
html = await r.text();
assert(html.includes('/api/guide/page/'));
assert(html.includes('/download'));
assert(!html.includes('__USER_HASH__'));

// Approved buyer status API, unlocked /account banner, /download & /api/guide/offline-shell
r = await req('/api/account/status', { cookie: buyer1Cookie });
assert.equal(r.status, 200);
assert.deepEqual(await r.json(), { approved: true, status: 'approved' });

r = await req('/account?unlocked=1', { cookie: buyer1Cookie });
assert.equal(r.status, 200);
html = await r.text();
assert(html.includes('Payment approved!'));
assert(html.includes('href="/reader"'));
assert(html.includes('href="/download"'));

r = await req('/download', { cookie: buyer1Cookie });
assert.equal(r.status, 200);
assert.equal(r.headers.get('X-Robots-Tag'), 'noindex, nofollow');
html = await r.text();
assert(html.includes('Save / Print as PDF'));
assert(html.includes('Download Offline Guide (.html)'));
assert(html.includes('/api/guide/page/43'));
assert(html.includes('/api/guide/offline-shell'));

r = await req('/api/guide/offline-shell', { cookie: buyer1Cookie });
assert.equal(r.status, 200);
assert(r.headers.get('Cache-Control')?.includes('no-store'));
html = await r.text();
assert(html.includes('/*__OFFLINE_PAGES_SCRIPT__*/'));
assert(html.includes('window.__OFFLINE_PAGES__'));
assert(!html.includes('/api/guide/page/'));
assert(!html.includes('__USER_HASH__'));
assert.equal((await req('/api/guide/offline-shell', { cookie: buyer2Cookie })).status, 403);
assert.equal((await req('/download', { cookie: buyer2Cookie })).status, 303);

// Reject & resubmit
r = await req('/api/orders', { method: 'POST', cookie: buyer2Cookie, body: { sender: 'Buyer Two', reference: 'TEST-REF-234' } });
assert.equal(r.status, 201);
const order2Id = (await r.json()).id;
assert.equal(
  (await req('/api/admin/decision', { method: 'POST', cookie: adminCookie, body: { id: order2Id, status: 'rejected', note: 'Transfer not found' } })).status,
  200,
);
assert.equal((await req('/api/guide/page/3', { cookie: buyer2Cookie })).status, 403);
assert.equal((await req('/api/orders', { method: 'POST', cookie: buyer2Cookie, body: { sender: 'Buyer Two', reference: 'TEST-REF-345' } })).status, 201);

// Bank settings normalization & dynamic bank name
assert.equal((await req('/api/admin/bank', { method: 'POST', cookie: buyer1Cookie, body: { bank: 'Kuda', name: 'Test', account: '1234567890' } })).status, 403);
assert.equal((await req('/api/admin/bank', { method: 'POST', cookie: adminCookie, body: { bank: 'Kuda', name: 'Test', account: '123 456 7890' } })).status, 200);
r = await req('/admin', { cookie: adminCookie });
html = await r.text();
assert(html.includes('Confirm funds in Kuda before approval.'));
assert(!html.includes('Confirm funds in OPay before approval.'));

console.log('PASS: Vercel app auth (signup/login/logout/cookies/open-redirect), CSP, HEAD/404, rewrites, cover/page caching, orders, status polling, download/PDF & offline-shell gates, duplicate/malformed JSON, 503 DB outage, CSRF, admin review, reader isolation, bank settings.');
