import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";

import redirectRouter from "./routes/redirect.js";
import shortenRouter from "./routes/shortUrl.js";

const app = express();
dotenv.config();

app.use(express.json());    
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));
app.use(bodyParser.json());

app.use("/shorten",shortenRouter);
app.use("/", redirectRouter);

app.listen(process.env.PORT);