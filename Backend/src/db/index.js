import net from "node:net";
if (net.setDefaultAutoSelectFamily) net.setDefaultAutoSelectFamily(false);
if (net.setDefaultAutoSelectFamilyAttemptTimeout) net.setDefaultAutoSelectFamilyAttemptTimeout(10000);

import dns from "node:dns";
dns.setDefaultResultOrder("ipv4first");

import { drizzle } from "drizzle-orm/node-postgres";
import pkg from "pg";
import "dotenv/config";

const { Pool } = pkg;

// 1. Use a connection Pool to support concurrent queries and resilient auto-reconnects
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

// Handle idle connection errors gracefully without crashing Node.js
pool.on("error", (err) => {
  console.warn("⚠️ Unexpected idle PostgreSQL pool error (recovered):", err.message);
});

// 2. Test initial connectivity
const testClient = await pool.connect();
testClient.release();

// 3. Wrap the pool in Drizzle and export it
export const db = drizzle(pool);

console.log("✅ Successfully connected to the AlignCare database!");
