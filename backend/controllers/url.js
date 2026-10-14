import { nanoid } from "nanoid";
import { saveUrl} from "../services/urlStore.js";
import dotenv from "dotenv";
dotenv.config();

export function shortenUrl(req, res) {
  const { longUrl } = req.body;

  if (!longUrl) {
    return res.status(400).json({
      error: "URL não informada"
    });
  }

  const shortCode = nanoid(8);

  saveUrl(shortCode, longUrl);

  const shortUrl = `${process.env.BASE_URL}/${shortCode}`;

  return res.status(201).json({
    longUrl,
    shortCode,
    shortUrl
  });
}