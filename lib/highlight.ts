import hljs from "highlight.js";

const PLAIN_TEXT_LANGUAGES = new Set(["text", "plaintext", "txt", "plain", "none", "raw", "mermaid"]);

const LANGUAGE_ALIASES: Record<string, string> = {
  ssh: "sshconfig",
  "ssh-config": "sshconfig",
  ssh_config: "sshconfig",
  shell: "bash",
  sh: "bash",
  zsh: "bash",
  console: "bash",
  terminal: "bash",
  env: "bash",
  dotenv: "bash",
  gitconfig: "ini",
  conf: "ini"
};

let sshConfigRegistered = false;

function ensureCustomLanguages() {
  if (sshConfigRegistered) {
    return;
  }

  hljs.registerLanguage("sshconfig", (instance) => ({
    name: "SSH Config",
    aliases: ["ssh-config", "ssh_config"],
    contains: [
      instance.HASH_COMMENT_MODE,
      instance.QUOTE_STRING_MODE,
      {
        begin: /^[ \t]*(?:Host|Match)(?=\s)/i,
        end: /$/,
        beginScope: "keyword",
        contains: [
          instance.HASH_COMMENT_MODE,
          instance.QUOTE_STRING_MODE,
          {
            className: "section",
            begin: /[^\s#]+/
          }
        ]
      },
      {
        className: "attr",
        begin: /^[ \t]*[A-Za-z][A-Za-z0-9]*(?=\s|=)/
      },
      {
        className: "literal",
        begin: /\b(?:yes|no|ask|confirm|accept-new|true|false|any|none)\b/i
      },
      {
        className: "string",
        begin: /~\/[^\s#]+/
      },
      {
        className: "number",
        begin: /\b\d+\b/
      }
    ]
  }));

  sshConfigRegistered = true;
}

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

function extractLanguage(preAttrs: string, codeAttrs: string): string | null {
  for (const attrs of [codeAttrs, preAttrs]) {
    const classMatch = attrs.match(/class\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const classValue = classMatch?.[1] ?? classMatch?.[2] ?? classMatch?.[3] ?? "";
    const langMatch = classValue.match(/(?:^|\s)(?:language|lang)-([a-z0-9_+#.-]+)/i);

    if (langMatch?.[1]) {
      return langMatch[1].toLowerCase();
    }

    const dataMatch = attrs.match(/data-(?:language|lang)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const dataValue = dataMatch?.[1] ?? dataMatch?.[2] ?? dataMatch?.[3];

    if (dataValue) {
      return dataValue.toLowerCase();
    }
  }

  return null;
}

function addHljsClass(codeAttrs: string): string {
  if (/class\s*=\s*(?:"[^"]*\bhljs\b[^"]*"|'[^']*\bhljs\b[^']*'|[^\s>]*\bhljs\b)/i.test(codeAttrs)) {
    return codeAttrs;
  }

  if (/class\s*=\s*"([^"]*)"/i.test(codeAttrs)) {
    return codeAttrs.replace(/class\s*=\s*"([^"]*)"/i, (_match, value: string) => `class="hljs ${value}"`);
  }

  if (/class\s*=\s*'([^']*)'/i.test(codeAttrs)) {
    return codeAttrs.replace(/class\s*=\s*'([^']*)'/i, (_match, value: string) => `class='hljs ${value}'`);
  }

  return `${codeAttrs} class="hljs"`;
}

export function highlightCodeBlocks(html: string): string {
  ensureCustomLanguages();

  return html.replace(
    /<pre([^>]*)>\s*<code([^>]*)>([\s\S]*?)<\/code>\s*<\/pre>/gi,
    (fullMatch, preAttrs: string, codeAttrs: string, rawCode: string) => {
      if (/style\s*=\s*["'][^"']*background/i.test(preAttrs) || /<span\b/i.test(rawCode)) {
        return fullMatch;
      }

      const rawLanguage = extractLanguage(preAttrs, codeAttrs);

      if (!rawLanguage || PLAIN_TEXT_LANGUAGES.has(rawLanguage)) {
        return fullMatch;
      }

      const resolvedLanguage = LANGUAGE_ALIASES[rawLanguage] ?? rawLanguage;

      if (!hljs.getLanguage(resolvedLanguage)) {
        return fullMatch;
      }

      const decodedCode = decodeHtmlEntities(rawCode);
      const highlighted = hljs.highlight(decodedCode, {
        language: resolvedLanguage,
        ignoreIllegals: true
      }).value;

      return `<pre${preAttrs}><code${addHljsClass(codeAttrs)}>${highlighted}</code></pre>`;
    }
  );
}
