# ShortURL - Frontend

Next.js (App Router) interface for ShortURL. See the [main README](../README.md) for the full project documentation.

```bash
cp .env.example .env     # NEXT_PUBLIC_URL = address of the API
npm install
npm run dev              # http://localhost:3000
```

| Script          | Description                      |
| --------------- | -------------------------------- |
| `npm run dev`   | Development server               |
| `npm run build` | Production build (standalone)    |
| `npm start`     | Run the production build         |
| `npm run lint`  | ESLint                           |

Styling: `app/globals.css` holds the design tokens and base styles; each component has its own `style.css` in its folder.
