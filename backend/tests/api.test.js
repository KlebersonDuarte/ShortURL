import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

// Integration tests: they need a running PostgreSQL (see README / docker compose).
// Values below are only defaults for local runs; CI passes its own through env.
process.env.PORT ??= "3911";
process.env.BASE_URL ??= `http://127.0.0.1:${process.env.PORT}`;
process.env.FRONTEND_URL ??= "http://localhost:3000";
process.env.DB_HOST ??= "localhost";
process.env.DB_PORT ??= "5432";
process.env.DB_NAME ??= "shorturl";
process.env.DB_USER ??= "postgres";

const BASE = `http://127.0.0.1:${process.env.PORT}`;
let pool;

const post = (body) =>
  fetch(`${BASE}/shorten`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

before(async () => {
  ({ default: pool } = await import("../database/connection.js"));

  // Make sure the table exists (the schema file is idempotent)
  const schema = await readFile(new URL("../database/schema.sql", import.meta.url), "utf8");
  await pool.query(schema);

  // Importing index.js starts the server
  await import("../index.js");
  await new Promise((resolve) => setTimeout(resolve, 300));
});

after(async () => {
  await pool.query("DELETE FROM urls WHERE long_url LIKE 'https://example.com/test-%'");
  await pool.end();
});

test("GET /health reports the API and the database are up", async () => {
  const res = await fetch(`${BASE}/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: "ok" });
});

test("POST /shorten without a URL returns 400", async () => {
  const res = await post({});
  assert.equal(res.status, 400);
});

test("POST /shorten rejects values that are not http(s) URLs", async () => {
  for (const longUrl of ["google.com", "javascript:alert(1)", "ftp://example.com/file"]) {
    const res = await post({ longUrl });
    assert.equal(res.status, 400, `${longUrl} should be rejected`);
  }
});

test("POST /shorten stores the URL in PostgreSQL", async () => {
  const longUrl = "https://example.com/test-store";
  const res = await post({ longUrl });
  assert.equal(res.status, 201);

  const body = await res.json();
  assert.equal(body.longUrl, longUrl);
  assert.equal(body.shortCode.length, 8);
  assert.equal(body.shortUrl, `${process.env.BASE_URL}/${body.shortCode}`);

  // The row really is in the database (not in memory)
  const { rows } = await pool.query("SELECT long_url FROM urls WHERE short_code = $1", [
    body.shortCode,
  ]);
  assert.equal(rows[0].long_url, longUrl);
});

test("GET /:shortCode redirects to the original URL", async () => {
  const longUrl = "https://example.com/test-redirect";
  const { shortCode } = await (await post({ longUrl })).json();

  const res = await fetch(`${BASE}/${shortCode}`, { redirect: "manual" });
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("location"), longUrl);
});

test("GET /:shortCode returns 404 for an unknown code", async () => {
  const res = await fetch(`${BASE}/doesnotexist`, { redirect: "manual" });
  assert.equal(res.status, 404);
});

test("a stored URL survives a lookup by a brand new connection pool", async () => {
  const longUrl = "https://example.com/test-persistence";
  const { shortCode } = await (await post({ longUrl })).json();

  const { default: pg } = await import("pg");
  const freshPool = new pg.Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  try {
    const { rows } = await freshPool.query("SELECT long_url FROM urls WHERE short_code = $1", [
      shortCode,
    ]);
    assert.equal(rows[0]?.long_url, longUrl);
  } finally {
    await freshPool.end();
  }
});
