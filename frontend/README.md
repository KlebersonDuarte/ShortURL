# ShortURL - Frontend

Web interface built with Next.js (App Router), React 19, TypeScript and Tailwind CSS 4. It talks to the API in `../backend`.

> The main [README](../README.md) explains the whole project and how to run everything with Docker. This file is about the frontend itself.

## Quick start

```bash
cd frontend
npm install                   # first time only (node_modules is not versioned)
cp .env.example .env
npm run dev                   # http://localhost:3000
```

Start the backend too (it listens on `http://localhost:3001`), otherwise shortening fails.

> Seeing red underlines on imports in your editor? Dependencies are not installed yet. Run `npm install`, then restart the editor's TypeScript server (VS Code: `Ctrl+Shift+P` → "TypeScript: Restart TS Server").

| Script          | What it does                                  |
| --------------- | --------------------------------------------- |
| `npm run dev`   | Development server with hot reload            |
| `npm run build` | Production build (`standalone` output)        |
| `npm start`     | Runs the production build                     |
| `npm run lint`  | ESLint                                        |

## Configuration

| Variable          | Description                                | Example                 |
| ----------------- | ------------------------------------------ | ----------------------- |
| `NEXT_PUBLIC_URL` | Address of the API, as seen by the browser | `http://localhost:3001` |

`NEXT_PUBLIC_*` variables are embedded **at build time**. After changing the value, restart `npm run dev`. With Docker it is passed as a build argument (from `BASE_URL` in the root `.env`).

## How the screen works

1. The user pastes a URL in `app/page.tsx` and submits.
2. `lib/api.ts` sends `POST /shorten` to the API and returns `{ longUrl, shortCode, shortUrl }`.
3. The new link is added to the list and each item is shown by `UrlResultCard` (short link, original URL, **Copy** button).
4. The list is also kept in the browser's `localStorage` (key `shortenedUrls`) as a visual history. The links themselves live in PostgreSQL, so they work even if this history is cleared.

## Folder guide

```text
frontend/
├── app/
│   ├── layout.tsx            # HTML shell, fonts, page title
│   ├── page.tsx              # the home page (form + results list)
│   ├── page.css              # styles of the home page
│   └── globals.css           # MASTER stylesheet: design tokens + base styles only
├── components/
│   ├── Navbar/               # Navbar.tsx + style.css
│   ├── Footer/               # Footer.tsx + style.css
│   └── UrlResultCard/        # UrlResultCard.tsx + style.css
├── lib/api.ts                # the call to the backend
├── public/                   # static files
├── next.config.ts            # output: "standalone" (used by the Docker image)
└── Dockerfile
```

## Styling conventions

- `app/globals.css` is the **master** stylesheet. It only has the design tokens (CSS variables such as `--primary`, `--surface`, `--border`) and base styles, wrapped in `@layer base` so Tailwind utilities can still override them.
- Every component keeps its own `style.css` **in the same folder** and imports it. Use the tokens instead of hard-coded colors.
- Styles that belong to the home page live in `app/page.css`.
- New component? Create `components/Name/Name.tsx` and `components/Name/style.css`.

## `"use client"`

Next.js components run on the server by default. A file needs `"use client"` at the top when it uses state, effects, browser APIs or event handlers. Here `app/page.tsx` (state and `localStorage`) and `UrlResultCard` (state and the clipboard) have it; `Navbar` and `Footer` do not, because they only render markup.

## Production build

`next.config.ts` sets `output: "standalone"`, so `npm run build` creates a small self-contained server in `.next/standalone`. The Docker image copies only that plus the static files and runs `node server.js` as a non-root user.
