import { nanoid } from "nanoid";
import { saveUrl } from "../services/urlService.js";
import { validateLongUrl } from "../validators/url.js";
import dotenv from "dotenv";
dotenv.config();

const UNIQUE_VIOLATION = "23505";
const MAX_ATTEMPTS = 5;

export async function shortenUrl(req, res) {
  const { longUrl } = req.body;

  if (!longUrl) {
    return res.status(400).json({
      error: "URL não informada"
    });
  }

  if (!validateLongUrl(longUrl).success) {
    return res.status(400).json({
      error: "URL inválida"
    });
  }

  try {
    // short_code is UNIQUE: in the (very unlikely) case of a collision
    // we simply generate another code and try again.
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const shortCode = nanoid(8);

      try {
        await saveUrl(shortCode, longUrl);

        const shortUrl = `${process.env.BASE_URL}/${shortCode}`;

        return res.status(201).json({
          longUrl,
          shortCode,
          shortUrl
        });
      } catch (error) {
        if (error.code !== UNIQUE_VIOLATION) throw error;
      }
    }

    throw new Error("Could not generate a unique short code");
  } catch (error) {
    console.error("Erro ao salvar URL:", error);

    return res.status(500).json({
      error: "Erro ao salvar URL"
    });
  }
}
