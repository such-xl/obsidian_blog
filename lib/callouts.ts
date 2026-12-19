type CalloutVariant = "note" | "info" | "tip" | "success" | "warning" | "danger" | "example" | "quote";

type CalloutMeta = {
  variant: CalloutVariant;
  defaultTitle: string;
};

const CALLOUT_MAP: Record<string, CalloutMeta> = {
  note: { variant: "note", defaultTitle: "Note" },
  abstract: { variant: "info", defaultTitle: "Abstract" },
  summary: { variant: "info", defaultTitle: "Summary" },
  tldr: { variant: "info", defaultTitle: "TL;DR" },
  info: { variant: "info", defaultTitle: "Info" },
  todo: { variant: "info", defaultTitle: "Todo" },
  tip: { variant: "tip", defaultTitle: "Tip" },
  hint: { variant: "tip", defaultTitle: "Hint" },
  important: { variant: "tip", defaultTitle: "Important" },
  success: { variant: "success", defaultTitle: "Success" },
  check: { variant: "success", defaultTitle: "Check" },
  done: { variant: "success", defaultTitle: "Done" },
  question: { variant: "warning", defaultTitle: "Question" },
  help: { variant: "warning", defaultTitle: "Help" },
  faq: { variant: "warning", defaultTitle: "FAQ" },
  warning: { variant: "warning", defaultTitle: "Warning" },
  caution: { variant: "warning", defaultTitle: "Caution" },
  attention: { variant: "warning", defaultTitle: "Attention" },
  failure: { variant: "danger", defaultTitle: "Failure" },
  fail: { variant: "danger", defaultTitle: "Fail" },
  missing: { variant: "danger", defaultTitle: "Missing" },
  danger: { variant: "danger", defaultTitle: "Danger" },
  error: { variant: "danger", defaultTitle: "Error" },
  bug: { variant: "danger", defaultTitle: "Bug" },
  example: { variant: "example", defaultTitle: "Example" },
  quote: { variant: "quote", defaultTitle: "Quote" },
  cite: { variant: "quote", defaultTitle: "Cite" }
};

const VARIANT_ICONS: Record<CalloutVariant, string> = {
  note: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  info: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
  tip: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.74V17h8v-2.26A7 7 0 0 0 12 2Z"/></svg>',
  success: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
  warning: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  danger: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>',
  example: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/></svg>',
  quote: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1Z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1Z"/></svg>'
};

const BLOCKQUOTE_TOKEN_RE = /<(\/?)blockquote\b[^>]*>|<pre\b[^>]*>[\s\S]*?<\/pre>/gi;
const FIRST_PARAGRAPH_RE = /^\s*<p\b[^>]*>([\s\S]*?)<\/p>/i;
const CALLOUT_HEADER_RE = /^\s*\[!([a-z0-9_-]+)\]([+-])?(?:[ \t]+([\s\S]*))?$/i;
const LINE_BREAK_RE = /<br\s*\/?>|\r?\n/i;

function resolveCalloutMeta(rawType: string): CalloutMeta {
  const normalized = rawType.toLowerCase();
  const known = CALLOUT_MAP[normalized];

  if (known) {
    return known;
  }

  return {
    variant: "note",
    defaultTitle: normalized.charAt(0).toUpperCase() + normalized.slice(1)
  };
}

function convertBlockquote(innerHtml: string): string | null {
  const firstParagraphMatch = innerHtml.match(FIRST_PARAGRAPH_RE);

  if (!firstParagraphMatch) {
    return null;
  }

  const firstParagraphContent = firstParagraphMatch[1];
  const breakMatch = firstParagraphContent.match(LINE_BREAK_RE);

  const firstLine = breakMatch ? firstParagraphContent.slice(0, breakMatch.index) : firstParagraphContent;
  const remainderOfFirstParagraph = breakMatch
    ? firstParagraphContent.slice((breakMatch.index ?? 0) + breakMatch[0].length).trim()
    : "";

  const headerMatch = firstLine.match(CALLOUT_HEADER_RE);

  if (!headerMatch) {
    return null;
  }

  const rawType = headerMatch[1].toLowerCase();
  const foldMarker = headerMatch[2];
  const customTitleHtml = headerMatch[3]?.trim();
  const meta = resolveCalloutMeta(rawType);
  const titleHtml = customTitleHtml && customTitleHtml.length > 0 ? customTitleHtml : meta.defaultTitle;
  const iconSvg = VARIANT_ICONS[meta.variant];

  const afterFirstParagraph = innerHtml.slice(firstParagraphMatch[0].length);
  const contentParts: string[] = [];

  if (remainderOfFirstParagraph.length > 0) {
    contentParts.push(`<p>${remainderOfFirstParagraph}</p>`);
  }

  const transformedRest = transformCallouts(afterFirstParagraph).trim();

  if (transformedRest.length > 0) {
    contentParts.push(transformedRest);
  }

  const contentHtml =
    contentParts.length > 0 ? `<div class="callout-content">${contentParts.join("\n")}</div>` : "";
  const iconHtml = `<span class="callout-icon" aria-hidden="true">${iconSvg}</span>`;
  const titleTextHtml = `<span class="callout-title-text">${titleHtml}</span>`;

  if (foldMarker) {
    const openAttr = foldMarker === "+" ? " open" : "";
    return `<details class="callout callout-${meta.variant}" data-callout="${rawType}"${openAttr}><summary class="callout-title">${iconHtml}${titleTextHtml}<span class="callout-chevron" aria-hidden="true"></span></summary>${contentHtml}</details>`;
  }

  return `<aside class="callout callout-${meta.variant}" data-callout="${rawType}"><div class="callout-title">${iconHtml}${titleTextHtml}</div>${contentHtml}</aside>`;
}

export function transformCallouts(html: string): string {
  const result: string[] = [];
  const regex = new RegExp(BLOCKQUOTE_TOKEN_RE.source, "gi");
  let cursor = 0;

  while (cursor < html.length) {
    regex.lastIndex = cursor;
    const match = regex.exec(html);

    if (!match) {
      result.push(html.slice(cursor));
      break;
    }

    // Skip <pre>...</pre> blocks untouched.
    if (match[0].toLowerCase().startsWith("<pre")) {
      result.push(html.slice(cursor, match.index + match[0].length));
      cursor = match.index + match[0].length;
      continue;
    }

    // Ignore stray closing </blockquote> tags at top level.
    if (match[1] === "/") {
      result.push(html.slice(cursor, match.index + match[0].length));
      cursor = match.index + match[0].length;
      continue;
    }

    // Found opening <blockquote>; scan forward to its matching closing tag.
    result.push(html.slice(cursor, match.index));
    const openStart = match.index;
    const innerStart = match.index + match[0].length;
    let depth = 1;
    let closeStart = -1;
    let closeEnd = -1;

    while (depth > 0) {
      const next = regex.exec(html);

      if (!next) {
        break;
      }

      if (next[0].toLowerCase().startsWith("<pre")) {
        continue;
      }

      if (next[1] === "/") {
        depth -= 1;

        if (depth === 0) {
          closeStart = next.index;
          closeEnd = next.index + next[0].length;
        }
      } else {
        depth += 1;
      }
    }

    if (closeStart === -1) {
      result.push(html.slice(openStart));
      break;
    }

    const innerHtml = html.slice(innerStart, closeStart);
    const converted = convertBlockquote(innerHtml);

    if (converted !== null) {
      result.push(converted);
    } else {
      result.push(html.slice(openStart, innerStart) + transformCallouts(innerHtml) + html.slice(closeStart, closeEnd));
    }

    cursor = closeEnd;
  }

  return result.join("");
}
