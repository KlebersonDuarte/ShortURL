-- ShortURL schema (PostgreSQL)
--
-- The database itself is created outside of this file:
--   * locally:        CREATE DATABASE shorturl;
--   * docker compose: created automatically through POSTGRES_DB
--
-- This file is idempotent, so it is safe to run more than once.

CREATE TABLE IF NOT EXISTS urls (
    id SERIAL PRIMARY KEY,
    short_code VARCHAR(20) NOT NULL UNIQUE,
    long_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
