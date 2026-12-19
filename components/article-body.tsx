"use client";

import { useEffect, useRef } from "react";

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

export function ArticleBody({ contentHtml }: { contentHtml: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const cleanups: Array<() => void> = [];
    const preElements = container.querySelectorAll("pre");

    preElements.forEach((pre) => {
      if (pre.closest(".code-block-wrapper") || !pre.parentNode) {
        return;
      }

      const code = pre.querySelector("code");
      const language = detectLanguage(pre, code);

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
      parent.insertBefore(wrapper, pre);
      wrapper.append(header, pre);

      cleanups.push(() => {
        copyButton.removeEventListener("click", handleCopy);

        if (resetTimer) {
          clearTimeout(resetTimer);
        }

        if (wrapper.parentNode) {
          wrapper.parentNode.insertBefore(pre, wrapper);
          wrapper.remove();
        }
      });
    });

    return () => {
      for (const cleanup of cleanups) {
        cleanup();
      }
    };
  }, [contentHtml]);

  return <div className="article-body" ref={containerRef} dangerouslySetInnerHTML={{ __html: contentHtml }} />;
}
