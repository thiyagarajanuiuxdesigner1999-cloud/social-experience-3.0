// One JSON document per visitor sandbox. In memory locally; PostgreSQL (own schema) in production.
class MemoryStore {
  constructor() { this.m = new Map(); }
  async init() {}
  async get(id) { const v = this.m.get(id); return v ? structuredClone(v.data) : null; }
  async put(id, data) { this.m.set(id, { data: structuredClone(data), at: Date.now() }); }
  async del(id) { this.m.delete(id); }
  async prune(maxAgeMs) { const cut = Date.now() - maxAgeMs; let n = 0; for (const [k, v] of this.m) if (v.at < cut) { this.m.delete(k); n++; } return n; }
}

class PgStore {
  constructor(url, schema) {
    const { Pool } = require('pg');
    this.schema = schema; this.t = `${schema}.sandboxes`;
    this.pool = new Pool({ connectionString: url, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined, max: 5 });
  }
  async init() {
    await this.pool.query(`CREATE SCHEMA IF NOT EXISTS ${this.schema}`);
    await this.pool.query(`CREATE TABLE IF NOT EXISTS ${this.t} (id text PRIMARY KEY, data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())`);
  }
  async get(id) { const { rows } = await this.pool.query(`SELECT data FROM ${this.t} WHERE id=$1`, [id]); return rows[0]?.data ?? null; }
  async put(id, data) {
    await this.pool.query(`INSERT INTO ${this.t} (id,data,updated_at) VALUES ($1,$2,now()) ON CONFLICT (id) DO UPDATE SET data=EXCLUDED.data, updated_at=now()`, [id, data]);
  }
  async del(id) { await this.pool.query(`DELETE FROM ${this.t} WHERE id=$1`, [id]); }
  async prune(maxAgeMs) {
    const r = await this.pool.query(`DELETE FROM ${this.t} WHERE updated_at < now() - ($1 || ' milliseconds')::interval`, [String(maxAgeMs)]);
    return r.rowCount;
  }
}

function createStore() {
  const schema = process.env.DB_SCHEMA || 'social3';
  if (!/^[a-z_][a-z0-9_]*$/.test(schema)) throw new Error('DB_SCHEMA must be a simple lowercase name');
  return process.env.DATABASE_URL ? new PgStore(process.env.DATABASE_URL, schema) : new MemoryStore();
}
module.exports = { createStore };
