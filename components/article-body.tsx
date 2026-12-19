"use client";

import { useEffect, useId, useRef } from "react";

let mermaidInitialized = false;
let mermaidRenderSeq = 0;

const MERMAID_THEME_VARIABLES = {
  background: "#fffdf8",
  primaryColor: "#e7efe7",
  primaryTextColor: "#20201d",
  primaryBorderColor: "#1c6b5a",
  lineColor: "#6c655d",
  secondaryColor: "#f3efe8",
  tertiaryColor: "#f6f2ea",
  clusterBkg: "#f6f2ea",
  clusterBorder: "#ded5c9",
  fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
};

function detectLanguage(pre: HTMLPreElement, code: HTMLElement | null): string {
  const candidates = [code?.className ?? "", pre.className];

  for (const className of candidates) {
    const match = className.match(/(?:^|\s)(?:language|lang)-([a-z0-9_+#.-]+)/i);

    if (match?.[1]) {
      return match[1];
    }
  }

  return pre.getAttribute("data-language") ?? pre.getAttribute("data-lang") ?? "code";
}

function isLightInlineBackground(pre: HTMLPreElement): boolean {
  const styleAttr = pre.getAttribute("style") ?? "";

  if (!/background/i.test(styleAttr)) {
    return false;
  }

  const rgb = window.getComputedStyle(pre).backgroundColor.match(/\d+(\.\d+)?/g);

  if (!rgb || rgb.length < 3) {
    return true;
  }

  const [r, g, b] = rgb.map(Number);
  const alpha = rgb.length >= 4 ? Number(rgb[3]) : 1;

  if (alpha === 0) {
    return false;
  }

  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5;
}

function wrapCodeBlock(pre: HTMLPreElement, code: HTMLElement | null, language: string): () => void {
  const wrapper = document.createElement("div");
  wrapper.className = "code-block-wrapper";

  if (isLightInlineBackground(pre)) {
    wrapper.dataset.customBg = "true";
  }

  const header = document.createElement("div");
  header.className = "code-block-header";

  const langLabel = document.createElement("span");
  langLabel.className = "code-block-lang";
  langLabel.textContent = language;

  const copyButton = document.createElement("button");
  copyButton.type = "button";
  copyButton.className = "code-block-copy";
  copyButton.textContent = "复制";
  copyButton.setAttribute("aria-label", `复制 ${language} 代码`);

  let resetTimer: ReturnType<typeof setTimeout> | undefined;

  const handleCopy = async () => {
    const text = code?.textContent ?? pre.textContent ?? "";

    try {
      await navigator.clipboard.writeText(text);
      copyButton.textContent = "已复制";
      copyButton.dataset.copied = "true";
    } catch {
      copyButton.textContent = "复制失败";
      delete copyButton.dataset.copied;
    }

    if (resetTimer) {
      clearTimeout(resetTimer);
    }

    resetTimer = setTimeout(() => {
      copyButton.textContent = "复制";
      delete copyButton.dataset.copied;
    }, 1800);
  };

  copyButton.addEventListener("click", handleCopy);
  header.append(langLabel, copyButton);

  const parent = pre.parentNode;

  if (parent) {
    parent.insertBefore(wrapper, pre);
    wrapper.append(header, pre);
  }

  return () => {
    copyButton.removeEventListener("click", handleCopy);

    if (resetTimer) {
      clearTimeout(resetTimer);
    }

    if (wrapper.parentNode) {
      wrapper.parentNode.insertBefore(pre, wrapper);
      wrapper.remove();
    }
  };
}

export function ArticleBody({ contentHtml }: { contentHtml: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const idPrefix = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    let cancelled = false;
    const cleanups: Array<() => void> = [];
    const mermaidTargets: Array<{ pre: HTMLPreElement; code: HTMLElement | null; source: string }> = [];

    const preElements = container.querySelectorAll("pre");

    preElements.forEach((pre) => {
      if (pre.closest(".code-block-wrapper") || !pre.parentNode) {
        return;
      }

      const code = pre.querySelector("code");
      const language = detectLanguage(pre, code);

      if (language.toLowerCase() === "mermaid") {
        const source = (code?.textContent ?? pre.textContent ?? "").trim();

        if (source) {
          mermaidTargets.push({ pre, code, source });
          return;
        }
      }

      cleanups.push(wrapCodeBlock(pre, code, language));
    });

    if (mermaidTargets.length > 0) {
      void (async () => {
        try {
          const { default: mermaid } = await import("mermaid");

          if (cancelled) {
            return;
          }

          if (!mermaidInitialized) {
            mermaid.initialize({
              startOnLoad: false,
              securityLevel: "strict",
              theme: "base",
              themeVariables: MERMAID_THEME_VARIABLES,
              flowchart: {
                useMaxWidth: true,
                padding: 16,
                nodeSpacing: 36,
                rankSpacing: 44,
                curve: "basis"
              }
            });
            mermaidInitialized = true;
          }

          for (const target of mermaidTargets) {
            if (cancelled || !target.pre.parentNode) {
              return;
            }

            try {
              const renderId = `mermaid-${idPrefix}-${++mermaidRenderSeq}`;
              const { svg, bindFunctions } = await mermaid.render(renderId, target.source);

              if (cancelled || !target.pre.parentNode) {
                return;
              }

              const diagram = document.createElement("div");
              diagram.className = "mermaid-diagram";
              diagram.innerHTML = svg;
              bindFunctions?.(diagram);

              const parent = target.pre.parentNode;
              parent.insertBefore(diagram, target.pre);
              target.pre.remove();

              cleanups.push(() => {
                if (diagram.parentNode) {
                  diagram.parentNode.insertBefore(target.pre, diagram);
                  diagram.remove();
                }
              });
            } catch {
              if (!cancelled && target.pre.parentNode) {
                cleanups.push(wrapCodeBlock(target.pre, target.code, "mermaid"));
              }
            }
          }
        } catch {
          if (cancelled) {
            return;
          }

          for (const target of mermaidTargets) {
            if (target.pre.parentNode) {
              cleanups.push(wrapCodeBlock(target.pre, target.code, "mermaid"));
            }
          }
        }
      })();
    }

    return () => {
      cancelled = true;
      for (const cleanup of cleanups) {
        cleanup();
      }
    };
  }, [contentHtml, idPrefix]);

  return <div className="article-body" ref={containerRef} dangerouslySetInnerHTML={{ __html: contentHtml }} />;
}
