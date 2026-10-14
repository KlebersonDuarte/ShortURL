import { getUrl } from "../services/urlService.js";

export async function redirectUrl(req, res) {
  const { shortCode } = req.params;

  try {
    const url = await getUrl(shortCode);

    if (!url) {
      return res.status(404).json({
        error: "URL não encontrada"
      });
    }

    return res.redirect(url.long_url);
  } catch (error) {
    console.error("Erro ao buscar URL:", error);

    return res.status(500).json({
      error: "Erro ao buscar URL"
    });
  }
}
