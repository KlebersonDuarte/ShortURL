# ShortURL - Backend

REST API built with Node.js 22 and Express. It creates short codes for long URLs, stores them in **PostgreSQL** and redirects visitors to the original address.

> The main [README](../README.md) explains the whole project and how to run everything with Docker. This file is about the API itself.

## Quick start

```bash
cd backend
npm install                   # first time only (node_modules is not versioned)
cp .env.example .env          # PowerShell: Copy-Item .env.example .env
# fill in the DB_* values
npm start                     # nodemon, restarts on every change
```

PostgreSQL must be running, and the database and table must exist:

```bash
psql -U postgres -c "CREATE DATABASE shorturl;"
psql -U postgres -d shorturl -f database/schema.sql
```

| Script           | What it does                                                    |
| ---------------- | --------------------------------------------------------------- |
| `npm start`      | Runs `index.js` with nodemon (development)                      |
| `npm run lint`   | ESLint                                                          |
| `npm run format` | Prettier                                                        |
| `npm test`       | Integration tests (needs PostgreSQL, see [Tests](#tests))       |

In production (Docker) the container runs `node index.js` directly.

## How a request travels

```text
HTTP request
   │
   ▼
index.js            CORS, JSON body and the list of routes
   │
   ▼
routes/             maps URL + method to a controller
   │
   ▼
controllers/        reads the request, validates it, writes the HTTP response
   │
   ▼
services/           the SQL queries (urlService.js)
   │
   ▼
database/connection.js   PostgreSQL connection pool
```

**Creating a link** (`POST /shorten`)

1. `controllers/url.js` checks that `longUrl` exists and is an `http(s)` URL (`validators/url.js`, using zod).
2. It generates an 8-character code with `nanoid`.
3. `services/urlService.js` inserts `short_code` and `long_url` into the `urls` table.
4. If the code already exists (the column is `UNIQUE`), it tries again with a new code, up to 5 times.

**Opening a link** (`GET /:shortCode`)

1. `controllers/redirect.js` asks `urlService` for the row with that code.
2. Found: `302` redirect to `long_url`. Not found: `404`.

Because the data is in PostgreSQL, links keep working after restarts and reboots.

## Folder guide

| Folder / file           | Purpose                                                                  |
| ----------------------- | ------------------------------------------------------------------------ |
| `index.js`              | App setup and route list. Also exposes `GET /health`                     |
| `database/connection.js`| `pg` connection pool (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`) |
| `database/schema.sql`   | The `urls` table (idempotent, safe to run twice)                         |
| `routes/`               | `shortUrl.js` (`POST /shorten`) and `redirect.js` (`GET /:shortCode`)    |
| `controllers/`          | `url.js` (create) and `redirect.js` (look up and redirect)               |
| `services/urlService.js`| `saveUrl` and `getUrl`, with parameterized queries                       |
| `validators/url.js`     | zod schema: only `http(s)` URLs, up to 2048 characters                   |
| `tests/`                | Integration tests                                                        |

`GET /health` is registered **above** `/:shortCode` on purpose; otherwise "health" would be treated as a short code.

## Endpoints

| Method | Route          | Body        | Success                                    | Errors                                  |
| ------ | -------------- | ----------- | ------------------------------------------ | --------------------------------------- |
| POST   | `/shorten`     | `longUrl`   | `201` `{ longUrl, shortCode, shortUrl }`   | `400` missing/invalid URL, `500`        |
| GET    | `/:shortCode`  |             | `302` to the original URL                  | `404` unknown code, `500`               |
| GET    | `/health`      |             | `200` `{ "status": "ok" }`                 | `503` database unavailable              |

```bash
curl -X POST http://localhost:3001/shorten \
  -H "Content-Type: application/json" \
  -d '{"longUrl":"https://github.com"}'
```

## Design decisions

- **Parameterized queries** (`$1`, `$2`): user input never becomes part of the SQL text, which prevents SQL injection.
- **Connection pool** instead of one connection per request.
- **Validation** rejects anything that is not `http(s)`. Without it, `google.com` would be saved and later redirect to a broken relative path.
- **Collisions** are handled by the `UNIQUE` constraint plus a retry, instead of checking first (which would be racy).
- **CORS** only allows `FRONTEND_URL`.

## Database

```sql
CREATE TABLE IF NOT EXISTS urls (
    id SERIAL PRIMARY KEY,
    short_code VARCHAR(20) NOT NULL UNIQUE,
    long_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Tests

The tests start the real server and talk to a real PostgreSQL: health, validation, create, redirect, 404 and persistence. They create the table from `database/schema.sql` and delete only the rows they created.

```bash
# Bash
DB_PASSWORD=your_password npm test

# PowerShell
$env:DB_PASSWORD="your_password"; npm test
```

No PostgreSQL installed? Start a throwaway one with Docker and point the tests at it:

```bash
docker run --rm -d --name shorturl-test-db -p 5433:5432 \
  -e POSTGRES_DB=shorturl -e POSTGRES_PASSWORD=test postgres:16-alpine
# wait a few seconds for PostgreSQL to start, then:
DB_PORT=5433 DB_PASSWORD=test npm test
docker stop shorturl-test-db
```

(`DB_*` variables are also read from `backend/.env`; real environment variables win.)
