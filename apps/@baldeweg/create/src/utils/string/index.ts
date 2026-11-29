import { UtilError } from "../shared/errors.js"

const UMLAUTS: Record<string, string> = {
  Ä: "ae",
  Ö: "oe",
  Ü: "ue",
  ä: "ae",
  ö: "oe",
  ü: "ue",
  ß: "ss",
}

const UMLAUT_PATTERN = new RegExp(`[${Object.keys(UMLAUTS).join("")}]`, "g")

/**
 * Creates a slug suitable for file names.
 */
export const slug = (term: string): string => {
  if (term.length === 0) {
    throw new UtilError(
      "INVALID_INPUT",
      "Cannot create a slug from an empty string",
    )
  }

  const result = term
    .replace(UMLAUT_PATTERN, (char) => UMLAUTS[char] ?? char)
    .toLowerCase()
    .replace(/[/ ]/g, "_")
    .replace(/[^a-z0-9_-]/g, "")
    .replace(/_{2,}/g, "_")
    .replace(/-{2,}/g, "-")

  if (result.length === 0) {
    throw new UtilError("INVALID_INPUT", `Slug from "${term}" is empty`)
  }

  return result
}
