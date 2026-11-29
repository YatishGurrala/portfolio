/**
 * Strict, zero-dependency frontmatter parser for trusted repository MDX files.
 * Replaces `gray-matter` / `js-yaml` to eliminate transitive YAML parser advisories
 * and explicitly reject executable or complex YAML tags (e.g. `!!js/function`, `!!omap`).
 */

const FORBIDDEN_YAML_TAG_PATTERN = /(^|\s)!![a-z0-9/_-]+/i;

function unquoteScalar(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return trimmed
      .slice(1, -1)
      .replace(/\\"/g, '"')
      .replace(/\\n/g, "\n")
      .replace(/\\\\/g, "\\");
  }
  if (trimmed.length >= 2 && trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }
  return trimmed;
}

function parseInlineArray(raw: string, lineNumber: number): string[] {
  const inner = raw.slice(1, -1).trim();
  if (!inner) {
    return [];
  }

  const items: string[] = [];
  let current = "";
  let quote: '"' | "'" | null = null;
  let escaped = false;

  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (escaped) {
      current += ch;
      escaped = false;
      continue;
    }
    if (ch === "\\" && quote === '"') {
      current += ch;
      escaped = true;
      continue;
    }
    if ((ch === '"' || ch === "'") && !quote) {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === quote) {
      quote = null;
      current += ch;
      continue;
    }
    if (ch === "," && !quote) {
      const value = unquoteScalar(current);
      if (value) {
        items.push(value);
      }
      current = "";
      continue;
    }
    current += ch;
  }

  if (quote) {
    throw new Error(`Unterminated string inside frontmatter array on line ${lineNumber}.`);
  }

  const tail = unquoteScalar(current);
  if (tail) {
    items.push(tail);
  }
  return items;
}

function stripInlineComment(raw: string): string {
  let quote: '"' | "'" | null = null;
  let escaped = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && quote === '"') {
      escaped = true;
      continue;
    }
    if ((ch === '"' || ch === "'") && !quote) {
      quote = ch;
      continue;
    }
    if (ch === quote) {
      quote = null;
      continue;
    }
    if (ch === "#" && !quote && (i === 0 || /\s/.test(raw[i - 1]))) {
      return raw.slice(0, i).trim();
    }
  }
  return raw.trim();
}

export function parseStrictFrontmatter(rawSource: string): {
  data: Record<string, unknown>;
  content: string;
} {
  const normalized = rawSource.replace(/^\uFEFF/, "");
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(normalized);
  if (!match) {
    return { data: {}, content: normalized };
  }

  const frontmatterBlock = match[1];
  const content = normalized.slice(match[0].length);
  const lines = frontmatterBlock.split(/\r?\n/);

  const data: Record<string, unknown> = {};
  let activeArrayKey: string | null = null;

  for (let idx = 0; idx < lines.length; idx++) {
    const lineNumber = idx + 2;
    const rawLine = lines[idx];
    const trimmed = rawLine.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    if (FORBIDDEN_YAML_TAG_PATTERN.test(trimmed)) {
      throw new Error(`Unsupported YAML tag in frontmatter on line ${lineNumber}.`);
    }

    // Block list item: "  - value"
    const listMatch = /^\s+-\s+(.*)$/.exec(rawLine);
    if (listMatch) {
      if (!activeArrayKey) {
        throw new Error(`Unexpected list item without parent key on line ${lineNumber}.`);
      }
      const listValue = unquoteScalar(stripInlineComment(listMatch[1]));
      const list = data[activeArrayKey];
      if (!Array.isArray(list)) {
        throw new Error(`Frontmatter key "${activeArrayKey}" is not an array on line ${lineNumber}.`);
      }
      if (listValue) {
        list.push(listValue);
      }
      continue;
    }

    // Key-value pair: "key: value"
    const kvMatch = /^([A-Za-z_][A-Za-z0-9_-]*):\s*(.*)$/.exec(rawLine);
    if (!kvMatch) {
      throw new Error(`Invalid frontmatter syntax on line ${lineNumber}: "${trimmed}".`);
    }

    const key = kvMatch[1];
    const rawValue = stripInlineComment(kvMatch[2]);

    if (!rawValue) {
      data[key] = [];
      activeArrayKey = key;
      continue;
    }

    activeArrayKey = null;

    if (rawValue.startsWith("[") && rawValue.endsWith("]")) {
      data[key] = parseInlineArray(rawValue, lineNumber);
    } else if (rawValue === "true" || rawValue === "false") {
      data[key] = rawValue === "true";
    } else {
      data[key] = unquoteScalar(rawValue);
    }
  }

  return { data, content };
}
