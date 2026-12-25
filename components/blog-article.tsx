"use client";

import { useEffect, useMemo, useRef } from "react";

import { MarkdownBody } from "@/components/markdown-content";
import { useSoftSnap } from "@/components/soft-snap";
import { parseBlogArticle } from "@/lib/blog-sections";

export default function BlogArticle({ content }: { content: string }) {
  const parsed = useMemo(() => parseBlogArticle(content), [content]);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (parsed.sections.length === 0) return;
    if (!parsed.sections.some((section) => section.snap)) return;
    const root = rootRef.current;
    if (!root) return;

    let scrollParent: HTMLElement | null = root.parentElement;
    let scroller: HTMLElement | null = null;
    while (scrollParent) {
      const style = window.getComputedStyle(scrollParent);
      if (
        (style.overflowY === "auto" || style.overflowY === "scroll") &&
        scrollParent.scrollHeight > scrollParent.clientHeight + 1
      ) {
        scroller = scrollParent;
        break;
      }
      scrollParent = scrollParent.parentElement;
    }

    const target: HTMLElement | SVGElement = scroller ?? document.documentElement;
    const className = scroller ? "blog-snap-scroller" : "blog-snap-root";
    target.classList.add(className);

    return () => {
      target.classList.remove(className);
    };
  }, [parsed]);

  useSoftSnap({
    rootRef,
    targetsSelector: ".blog-article-intro, .blog-article-section",
    enabled:
      parsed.sections.some((section) => section.snap) ||
      (parsed.intro.trim() !== "" && parsed.sections.length > 0),
  });

  return (
    <div ref={rootRef} className="blog-article">
      {parsed.intro.trim() !== "" && (
        <div className="blog-article-intro" data-snap="true">
          <MarkdownBody content={parsed.intro} />
        </div>
      )}

      {parsed.sections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          className={`blog-article-section${
            section.snap ? "" : " is-no-snap"
          }`}
          data-snap={section.snap ? "true" : "false"}
        >
          <MarkdownBody content={section.markdown} />
        </section>
      ))}
    </div>
  );
}
