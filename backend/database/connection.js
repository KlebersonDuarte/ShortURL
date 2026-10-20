import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

// A pool keeps a few connections open and reuses them between requests,
// instead of opening a new connection to PostgreSQL on every request.
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

export default pool;
