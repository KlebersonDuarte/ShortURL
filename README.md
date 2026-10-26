# ShortURL

[![CI](https://github.com/KlebersonDuarte/ShortURL/actions/workflows/ci.yml/badge.svg)](https://github.com/KlebersonDuarte/ShortURL/actions/workflows/ci.yml)

A URL shortener in the spirit of Bitly. Paste a long link, get a short one, and share it.
When someone opens the short link, the API looks it up in **PostgreSQL** and redirects to the original address, so links keep working after restarts.

## Features

- Shorten any `http`/`https` URL into an 8-character code
- Links are stored in PostgreSQL and survive page reloads, restarts and reboots
- Redirect from `/:shortCode` to the original URL (`302`)
- Input validation with [zod](https://zod.dev) and parameterized SQL queries (no SQL injection)
- Automatic retry if a generated code ever collides
- Modern dark UI with a history of your latest links and a one-click **Copy** button
- Health endpoint, Docker setup, automated tests and CI/CD

## Tech stack

| Layer    | Technologies                                                    |
| -------- | --------------------------------------------------------------- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, plain CSS     |
| Backend  | Node.js 22, Express 5, `pg`, `nanoid`, `zod`                    |
| Database | PostgreSQL 16                                                   |
| DevOps   | Docker, Docker Compose, GitHub Actions, GitHub Container Registry |

## How it works

```text
Create a link                        Open a link

Next.js                              Browser
   │ POST /shorten                      │ GET /abc123
   ▼                                    ▼
Express ── creates shortCode         Express
   │                                    │
   ▼                                    ▼
PostgreSQL (short_code → long_url)   PostgreSQL
                                        │
                                        ▼
                                     302 Redirect → original URL
```

## Getting started

### Option 1: Docker (recommended)

Requires [Docker](https://docs.docker.com/get-docker/) with Compose.

```bash
git clone https://github.com/KlebersonDuarte/ShortURL.git
cd ShortURL

cp .env.example .env        # then set POSTGRES_PASSWORD
docker compose up --build
```

| Service  | URL                     |
| -------- | ----------------------- |
| Frontend | http://localhost:3000   |
| API      | http://localhost:3001   |

The database schema is applied automatically the first time the database volume is created.
To reset everything, run `docker compose down -v`.

### Which `.env` file do I need?

| File                | Used when                                                            |
| ------------------- | -------------------------------------------------------------------- |
| `.env` (root)       | Running with **Docker Compose** (the recommended way)                |
| `backend/.env`      | Running the API **without Docker** (`npm start`)                   |
| `frontend/.env`     | Running the frontend without Docker (only the API address)           |

If you only use Docker, the root `.env` is the only one you need. The tests do not need any `.env`: they read the database settings from environment variables and wait for the database to be ready.

### Option 2: Run locally

Requires Node.js 22+ and a running PostgreSQL.

> **First time?** `node_modules` is not part of the repository, so run `npm install` inside **both** `backend/` and `frontend/` before starting them. Without it the editor shows red errors on every import and the apps will not start. (With Docker you can skip this: the images install everything themselves.)

**1. Create the database and the table**

```bash
psql -U postgres -c "CREATE DATABASE shorturl;"
psql -U postgres -d shorturl -f backend/database/schema.sql
```

**2. Start the backend**

```bash
cd backend
cp .env.example .env        # fill in the DB_* values
npm install
npm start
```

**3. Start the frontend** (in another terminal)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:3000.

## Environment variables

### Backend (`backend/.env`)

| Variable       | Description                                  | Example                 |
| -------------- | -------------------------------------------- | ----------------------- |
| `PORT`         | Port the API listens on                      | `3001`                  |
| `FRONTEND_URL` | Allowed CORS origin                          | `http://localhost:3000` |
| `BASE_URL`     | Public API address used to build short links | `http://localhost:3001` |
| `DB_HOST`      | PostgreSQL host                              | `localhost`             |
| `DB_PORT`      | PostgreSQL port                              | `5432`                  |
| `DB_NAME`      | Database name                                | `shorturl`              |
| `DB_USER`      | Database user                                | `postgres`              |
| `DB_PASSWORD`  | Database password                            | `change_me`             |

### Frontend (`frontend/.env`)

| Variable          | Description                          | Example                 |
| ----------------- | ------------------------------------ | ----------------------- |
| `NEXT_PUBLIC_URL` | Address of the API used by the browser | `http://localhost:3001` |

> `NEXT_PUBLIC_*` variables are embedded at **build time**. In Docker it is passed as a build argument.

### Docker Compose (`.env` in the project root)

See [`.env.example`](.env.example): `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `FRONTEND_URL`, `BASE_URL`.

## API

| Method | Route          | Description                                  |
| ------ | -------------- | -------------------------------------------- |
| POST   | `/shorten`     | Creates a short URL                          |
| GET    | `/:shortCode`  | Redirects (`302`) to the original URL        |
| GET    | `/health`      | Checks the API and the database connection   |

**Create a short URL**

```bash
curl -X POST http://localhost:3001/shorten \
  -H "Content-Type: application/json" \
  -d '{"longUrl": "https://github.com/KlebersonDuarte"}'
```

```json
{
  "longUrl": "https://github.com/KlebersonDuarte",
  "shortCode": "aB3dE_9x",
  "shortUrl": "http://localhost:3001/aB3dE_9x"
}
```

| Status | Meaning                                 |
| ------ | --------------------------------------- |
| `201`  | Short URL created                       |
| `400`  | Missing or invalid URL                  |
| `404`  | Unknown short code (on redirect)        |
| `500`  | Unexpected error while using the database |

## Database

```sql
CREATE TABLE IF NOT EXISTS urls (
    id SERIAL PRIMARY KEY,
    short_code VARCHAR(20) NOT NULL UNIQUE,
    long_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

The file lives in [`backend/database/schema.sql`](backend/database/schema.sql).

## Project structure

```text
ShortURL/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml              # lint, tests, build, Docker smoke test
│   │   └── release.yml         # publishes Docker images on v* tags
│   └── dependabot.yml
├── backend/
│   ├── controllers/            # request handlers (url.js, redirect.js)
│   ├── database/               # connection pool + schema.sql
│   ├── routes/
│   ├── services/               # urlService.js (SQL queries)
│   ├── tests/                  # integration tests
│   ├── validators/             # zod schemas
│   ├── Dockerfile
│   └── index.js
├── frontend/
│   ├── app/                    # page, layout, globals.css (tokens + base), page.css
│   ├── components/
│   │   ├── Navbar/             # Navbar.tsx + style.css
│   │   ├── Footer/             # Footer.tsx + style.css
│   │   └── UrlResultCard/      # UrlResultCard.tsx + style.css
│   ├── lib/api.ts
│   └── Dockerfile
├── docker-compose.yml
└── .env.example
```

### More documentation

- [`backend/README.md`](backend/README.md): how a request travels through the API, endpoints and design decisions
- [`frontend/README.md`](frontend/README.md): pages, styling conventions and configuration

### Styling conventions

- `app/globals.css` is the **master** stylesheet: design tokens (CSS variables) and base styles only.
- Every component keeps its own `style.css` next to its `.tsx` file and imports it.
- Page-level styles live in `app/page.css`.

## Tests

The backend has integration tests that run against a real PostgreSQL (health, validation, create, redirect, 404 and persistence).

```bash
cd backend
npm test        # needs PostgreSQL and the DB_* variables
npm run lint
```

No PostgreSQL installed? Start a throwaway one with Docker and point the tests at it:

```bash
docker run --rm -d --name shorturl-test-db -p 5433:5432 \
  -e POSTGRES_DB=shorturl -e POSTGRES_PASSWORD=test postgres:16-alpine
DB_PORT=5433 DB_PASSWORD=test npm test
docker stop shorturl-test-db
```

More details in [`backend/README.md`](backend/README.md#tests).

## CI/CD

| Workflow                                  | Trigger                  | What it does                                                                                           |
| ----------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------ |
| [`ci.yml`](.github/workflows/ci.yml)      | push, pull request       | Backend lint + tests (PostgreSQL service), frontend lint + build, Docker build and end-to-end smoke test |
| [`release.yml`](.github/workflows/release.yml) | tag `v*`            | Runs CI, publishes `shorturl-backend` and `shorturl-frontend` images to GHCR, creates a GitHub Release |

To publish a release:

```bash
git tag v1.0.0
git push origin v1.0.0
```

Dependabot keeps npm packages, Dockerfiles and GitHub Actions up to date.

## Roadmap

- [ ] Click counter per link
- [ ] Link expiration
- [ ] Accounts, so each user can list only their own links (a public `GET /urls` would expose everyone's links)
- [ ] Custom aliases

## License

Created for study purposes.
