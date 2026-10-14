import pool from "../database/connection.js";

// Parameterized queries ($1, $2) keep user input out of the SQL text,
// which protects against SQL injection.

export async function saveUrl(shortCode, longUrl) {
  const result = await pool.query(
    `
    INSERT INTO urls (short_code, long_url)
    VALUES ($1, $2)
    RETURNING id, short_code, long_url, created_at
    `,
    [shortCode, longUrl],
  );

  return result.rows[0];
}

export async function getUrl(shortCode) {
  const result = await pool.query(
    `
    SELECT long_url
    FROM urls
    WHERE short_code = $1
    `,
    [shortCode],
  );

  return result.rows[0];
}
