import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";

import redirectRouter from "./routes/redirect.js";
import shortenRouter from "./routes/shortUrl.js";
import pool from "./database/connection.js";

const app = express();
dotenv.config();

app.use(express.json());    
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));
app.use(bodyParser.json());

app.use("/shorten",shortenRouter);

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

app.listen(process.env.PORT);