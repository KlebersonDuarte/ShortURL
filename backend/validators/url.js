import { z } from "zod";

// Only http(s) URLs are accepted. Without this, something like "google.com"
// would be saved and later redirect to a broken relative path.
const longUrlSchema = z
  .url({ protocol: /^https?$/, message: "URL inválida" })
  .max(2048, "URL muito longa");

export function validateLongUrl(value) {
  return longUrlSchema.safeParse(value);
}
