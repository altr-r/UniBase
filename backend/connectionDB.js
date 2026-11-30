const mysql = require("mysql2/promise");

// A pool, not a single connection: the old code cached one connection
// forever, which goes stale when the host sleeps (Render free tier) or
// the database scales to zero (TiDB Serverless). A pool hands out a
// fresh connection per query and reconnects on its own.
// The return value still has .execute() / .query(), so every service
// that calls createConnection() works unchanged.
let pool;

const createConnection = async () => {
  if (pool) return pool;

  pool = mysql.createPool({
    host: process.env.HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.PASSWORD,
    database: process.env.DATABASE,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
    // TiDB Cloud (and most managed MySQL) requires TLS. Local MySQL
    // usually has no TLS, so this is opt-in: set DB_SSL=true on Render,
    // leave it unset/false for local development.
    ssl:
      process.env.DB_SSL === "true"
        ? { minVersion: "TLSv1.2", rejectUnauthorized: true }
        : undefined,
  });

  // Fail fast at startup if the database is unreachable, instead of
  // failing on the first request.
  try {
    await pool.query("SELECT 1");
  } catch (err) {
    console.error("Database connection failed:", err);
    throw err;
  }
  console.log("Database connected successfully");
  return pool;
};

module.exports = { createConnection };
