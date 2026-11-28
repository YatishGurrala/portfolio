/**
 * Safely serialize structured data for embedding inside a <script type="application/ld+json"> tag.
 * Escapes characters that could break out of a script element or cause HTML/JS parsing issues.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

