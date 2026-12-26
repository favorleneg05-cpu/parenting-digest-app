import { neon } from '@neondatabase/serverless';

export const DEFAULT_BANK = {
  bank: 'OPay',
  account: '8060541643',
  name: 'Emmanuel Uche',
};

let cachedSql = null;
let schemaReady = null;

function getSql() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not configured');
  }
  if (!cachedSql) {
    cachedSql = neon(url);
  }
  return cachedSql;
}

async function ensureSchema(sql) {
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL DEFAULT '',
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id),
          email TEXT NOT NULL,
          sender TEXT NOT NULL,
          transfer_ref TEXT NOT NULL UNIQUE,
          amount INTEGER NOT NULL CHECK (amount = 250000),
          status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          decided_at TIMESTAMPTZ,
          decided_by TEXT,
          decision_note TEXT NOT NULL DEFAULT ''
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS orders_user_time ON orders(user_id, created_at DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS orders_status ON orders(status, created_at)
      `;
      await sql`
        CREATE UNIQUE INDEX IF NOT EXISTS orders_one_active
        ON orders(user_id)
        WHERE status IN ('pending', 'approved')
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        )
      `;
    })().catch((err) => {
      schemaReady = null;
      throw err;
    });
  }
  await schemaReady;
}

function formatTs(v) {
  if (!v) return null;
  if (v instanceof Date) return v.toISOString().replace('T', ' ').slice(0, 19);
  return String(v).replace('T', ' ').slice(0, 19);
}

export function createPostgresStore() {
  async function ready() {
    const sql = getSql();
    await ensureSchema(sql);
    return sql;
  }

  return {
    async findUserByEmail(email) {
      const sql = await ready();
      const rows = await sql`
        SELECT id, email, name, password_hash
        FROM users
        WHERE LOWER(email) = LOWER(${email})
        LIMIT 1
      `;
      return rows[0] || null;
    },

    async findUserById(id) {
      const sql = await ready();
      const rows = await sql`
        SELECT id, email, name
        FROM users
        WHERE id = ${id}
        LIMIT 1
      `;
      return rows[0] || null;
    },

    async createUser({ id, email, name, passwordHash }) {
      const sql = await ready();
      await sql`
        INSERT INTO users (id, email, name, password_hash)
        VALUES (${id}, ${email}, ${name}, ${passwordHash})
      `;
    },

    async getBank() {
      const sql = await ready();
      const rows = await sql`
        SELECT value FROM settings WHERE key = 'bank' LIMIT 1
      `;
      return rows[0] ? JSON.parse(rows[0].value) : DEFAULT_BANK;
    },

    async setBank(bankData) {
      const sql = await ready();
      const value = JSON.stringify(bankData);
      await sql`
        INSERT INTO settings (key, value)
        VALUES ('bank', ${value})
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
      `;
    },

    async getLatestOrderForUser(userId) {
      const sql = await ready();
      const rows = await sql`
        SELECT id, status, created_at, decided_at, decision_note, transfer_ref
        FROM orders
        WHERE user_id = ${userId}
        ORDER BY CASE status WHEN 'approved' THEN 0 WHEN 'pending' THEN 1 ELSE 2 END, created_at DESC
        LIMIT 1
      `;
      if (!rows[0]) return null;
      return {
        ...rows[0],
        created_at: formatTs(rows[0].created_at),
        decided_at: formatTs(rows[0].decided_at),
      };
    },

    async hasApprovedOrder(userId) {
      const sql = await ready();
      const rows = await sql`
        SELECT id FROM orders WHERE user_id = ${userId} AND status = 'approved' LIMIT 1
      `;
      return Boolean(rows[0]);
    },

    async hasActiveOrder(userId) {
      const sql = await ready();
      const rows = await sql`
        SELECT id FROM orders WHERE user_id = ${userId} AND status IN ('pending', 'approved') LIMIT 1
      `;
      return Boolean(rows[0]);
    },

    async createOrder({ id, userId, email, sender, transferRef, amount }) {
      const sql = await ready();
      await sql`
        INSERT INTO orders (id, user_id, email, sender, transfer_ref, amount, status)
        VALUES (${id}, ${userId}, ${email}, ${sender}, ${transferRef}, ${amount}, 'pending')
      `;
    },

    async listOrders(limit = 300) {
      const sql = await ready();
      const rows = await sql`
        SELECT id, user_id, email, sender, transfer_ref, amount, status, created_at, decided_at, decided_by, decision_note
        FROM orders
        ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, created_at DESC
        LIMIT ${limit}
      `;
      return rows.map((r) => ({
        ...r,
        created_at: formatTs(r.created_at),
        decided_at: formatTs(r.decided_at),
      }));
    },

    async getOrderCounts() {
      const sql = await ready();
      const rows = await sql`
        SELECT status, COUNT(*)::int AS total FROM orders GROUP BY status
      `;
      return Object.fromEntries(rows.map((r) => [r.status, Number(r.total)]));
    },

    async decideOrder({ id, status, decidedBy, note }) {
      const sql = await ready();
      const rows = await sql`
        UPDATE orders
        SET status = ${status}, decided_at = NOW(), decided_by = ${decidedBy}, decision_note = ${note}
        WHERE id = ${id} AND status = 'pending'
        RETURNING id
      `;
      return rows.length > 0;
    },
  };
}
