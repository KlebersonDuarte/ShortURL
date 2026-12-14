import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

import redirectRouter from "./routes/redirect.js";
import shortenRouter from "./routes/shortUrl.js";
import pool from "./database/connection.js";

dotenv.config({ quiet: true });

const app = express();
const port = Number(process.env.PORT) || 3001;

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));
app.use(express.json({ limit: "10kb" }));

const shortenLimiter = rateLimit({
  windowMs: 60_000,
  limit: Number(process.env.SHORTEN_RATE_LIMIT) || 60,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Muitas requisições. Tente novamente em instantes." }
});

app.use("/shorten", shortenLimiter, shortenRouter);

// Health check used by Docker and CI (must stay above the /:shortCode route)
app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok" });
  } catch {
    res.status(503).json({ status: "database unavailable" });
  }
});

app.use("/", redirectRouter);

// Malformed or oversized JSON bodies reach here instead of Express's default HTML error page.
app.use((error, req, res, _next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "JSON inválido" });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Corpo da requisição muito grande" });
  }
  console.error("Erro não tratado:", error);
  return res.status(500).json({ error: "Erro interno" });
});

app.listen(port);
