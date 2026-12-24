import katex from "katex";

const PROTECTED_BLOCK_RE =
  /(<pre\b[^>]*>[\s\S]*?<\/pre>|<code\b[^>]*>[\s\S]*?<\/code>|<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<svg\b[^>]*>[\s\S]*?<\/svg>)/gi;

const STANDALONE_DISPLAY_MATH_RE = /<p\b[^>]*>\s*\$\$([\s\S]+?)\$\$\s*<\/p>/gi;
const HTML_TAG_OR_TEXT_RE = /(<[^>]+>)/g;

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_match, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_match, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&amp;/g, "&");
}

function renderKatex(rawTex: string, displayMode: boolean): string {
  const tex = decodeHtmlEntities(rawTex).trim();

  if (!tex) {
    return displayMode ? "$$ $$" : "$ $";
  }

  return katex.renderToString(tex, {
    displayMode,
    throwOnError: false,
    strict: false,
    output: "htmlAndMathml"
  });
}

function findInlineMathEnd(text: string, openIndex: number): number {
  for (let i = openIndex + 1; i < text.length; i += 1) {
    const ch = text[i];

    if (ch === "\n" || ch === "\r") {
      return -1;
    }

    if (ch === "\\") {
      i += 1;
      continue;
    }

    if (ch === "$") {
      if (text[i + 1] === "$") {
        i += 1;
        continue;
      }

      if (i === openIndex + 1 || /\s/.test(text[i - 1])) {
        return -1;
      }

      if (/\d/.test(text[i + 1] ?? "")) {
        return -1;
      }

      return i;
    }
  }

  return -1;
}

function renderMathInTextSegment(text: string): string {
  if (!text.includes("$")) {
    return text;
  }

  let output = "";
  let cursor = 0;

  while (cursor < text.length) {
    const dollarIndex = text.indexOf("$", cursor);

    if (dollarIndex === -1) {
      output += text.slice(cursor);
      break;
    }

    if (dollarIndex > 0 && text[dollarIndex - 1] === "\\") {
      output += text.slice(cursor, dollarIndex - 1) + "$";
      cursor = dollarIndex + 1;
      continue;
    }

    output += text.slice(cursor, dollarIndex);

    if (text[dollarIndex + 1] === "$") {
      const closeIndex = text.indexOf("$$", dollarIndex + 2);

      if (closeIndex !== -1) {
        const body = text.slice(dollarIndex + 2, closeIndex);
        output += `<span class="math-display-inline">${renderKatex(body, true)}</span>`;
        cursor = closeIndex + 2;
        continue;
      }

      output += "$$";
      cursor = dollarIndex + 2;
      continue;
    }

    const nextChar = text[dollarIndex + 1] ?? "";

    if (!nextChar || /\s/.test(nextChar)) {
      output += "$";
      cursor = dollarIndex + 1;
      continue;
    }

    const closeIndex = findInlineMathEnd(text, dollarIndex);

    if (closeIndex === -1) {
      output += "$";
      cursor = dollarIndex + 1;
      continue;
    }

    const body = text.slice(dollarIndex + 1, closeIndex);
    output += renderKatex(body, false);
    cursor = closeIndex + 1;
  }

  return output;
}

export function renderMathInHtml(html: string): string {
  if (!html.includes("$")) {
    return html;
  }

  const protectedBlocks: string[] = [];
  const withPlaceholders = html.replace(PROTECTED_BLOCK_RE, (match) => {
    const index = protectedBlocks.push(match) - 1;
    return `\u0000PROTECTED_${index}\u0000`;
  });

  const withDisplayBlocks = withPlaceholders.replace(STANDALONE_DISPLAY_MATH_RE, (_match, body: string) => {
    return `<div class="math-display">${renderKatex(body, true)}</div>`;
  });

  const withInlineAndDisplay = withDisplayBlocks
    .split(HTML_TAG_OR_TEXT_RE)
    .map((part) => (part.startsWith("<") && part.endsWith(">") ? part : renderMathInTextSegment(part)))
    .join("");

  return withInlineAndDisplay.replace(/\u0000PROTECTED_(\d+)\u0000/g, (_match, idx: string) => {
    return protectedBlocks[Number(idx)] ?? "";
  });
}
