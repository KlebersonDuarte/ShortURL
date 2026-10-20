import { getUrl } from "../services/urlStore.js";

export function redirectUrl(req, res) {
  const { shortCode } = req.params;

  const longUrl = getUrl(shortCode);

  if (!longUrl) {
    return res.status(404).json({
      error: "URL não encontrada"
    });
  }

  return res.redirect(longUrl);
}