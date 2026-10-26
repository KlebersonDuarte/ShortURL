import { z } from "zod";

const longUrlSchema = z
  .url({ protocol: /^https?$/, message: "URL inválida" })
  .max(2048, "URL muito longa");

export function validateLongUrl(value) {
  return longUrlSchema.safeParse(value);
}
