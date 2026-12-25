"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { List } from "lucide-react";

import { MarkdownBody } from "@/components/markdown-content";
import {
  parseBlogArticle,
  type BlogArticleSection,
} from "@/lib/blog-sections";

type ReadingMode = "page" | "preview";

type BlogArticleProps = {
  content: string;
  showTableOfContents?: boolean;
  showReadingProgress?: boolean;
  mode?: ReadingMode;
};

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function TableOfContentsList({
  sections,
  activeId,
  onNavigate,
}: {
  sections: BlogArticleSection[];
  activeId: string;
  onNavigate?: (event: MouseEvent<HTMLAnchorElement>, id: string) => void;
}) {
  return (
    <ol className="blog-toc-list">
      {sections.map((section) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            aria-current={activeId === section.id ? "location" : undefined}
            onClick={
              onNavigate
                ? (event) => onNavigate(event, section.id)
                : undefined
            }
            className="blog-toc-link"
          >
            <span className="blog-toc-dot" aria-hidden="true" />
            <span className="blog-toc-label" title={section.title}>
              {section.title}
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}

export default function BlogArticle({
  content,
  showTableOfContents = true,
  showReadingProgress = true,
  mode = "page",
}: BlogArticleProps) {
  const parsed = useMemo(() => parseBlogArticle(content), [content]);
  const sections = parsed.sections;
  const hasToc = showTableOfContents && sections.length >= 2;
  const sectionKey = sections.map((section) => section.id).join("|");

  const rootRef = useRef<HTMLDivElement | null>(null);
  const articleRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
  const resolvedActiveId = sections.some((section) => section.id === activeId)
    ? activeId
    : sections[0]?.id ?? "";

  useEffect(() => {
    const root = rootRef.current;
    const article = articleRef.current;
    if (!root || !article) return;

    const scroller =
      mode === "preview"
        ? (root.closest("[data-blog-reading-scroll]") as HTMLElement | null)
        : null;
    const scrollSource: EventTarget = scroller ?? window;
    let frame = 0;
    let disposed = false;

    const update = () => {
      frame = 0;
      if (disposed) return;

      const scrollTop = scroller ? scroller.scrollTop : window.scrollY;
      const viewportHeight = scroller
        ? scroller.clientHeight
        : window.innerHeight;
      const scrollRectTop = scroller
        ? scroller.getBoundingClientRect().top
        : 0;
      const articleRect = article.getBoundingClientRect();
      const articleTop = scroller
        ? articleRect.top - scrollRectTop + scroller.scrollTop
        : articleRect.top + window.scrollY;
      const articleBottom = articleTop + articleRect.height;

      const topOffset = mode === "page" ? 64 : 0;
      const start = articleTop - topOffset;
      const end = articleBottom - viewportHeight;

      let progress = 0;
      if (articleBottom <= scrollTop + viewportHeight + 1) {
        progress = 1;
      } else if (end > start) {
        progress = Math.min(
          1,
          Math.max(0, (scrollTop - start) / (end - start))
        );
      } else if (scrollTop >= start) {
        progress = 1;
      }

      const bar = progressRef.current;
      if (bar) {
        bar.style.transform = `scaleX(${progress.toFixed(4)})`;
        bar.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
      }

      if (!hasToc) return;

      const sectionEls = Array.from(
        article.querySelectorAll<HTMLElement>("[data-blog-section]")
      );
      if (sectionEls.length === 0) return;

      const activationLine =
        mode === "page"
          ? Math.min(240, Math.max(120, viewportHeight * 0.3))
          : Math.max(72, viewportHeight * 0.28);

      let nextActive = sectionEls[0].id;
      for (const element of sectionEls) {
        const top =
          element.getBoundingClientRect().top -
          (scroller ? scrollRectTop : 0);
        if (top <= activationLine) {
          nextActive = element.id;
        } else {
          break;
        }
      }
      if (progress >= 0.995) {
        nextActive = sectionEls[sectionEls.length - 1].id;
      }

      setActiveId((previous) =>
        previous === nextActive ? previous : nextActive
      );
    };

    const schedule = () => {
      if (disposed || frame) return;
      frame = window.requestAnimationFrame(update);
    };

    schedule();
    scrollSource.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);

    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(article);

    document.fonts?.ready.then(schedule).catch(() => {});

    return () => {
      disposed = true;
      if (frame) window.cancelAnimationFrame(frame);
      scrollSource.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
      resizeObserver.disconnect();
    };
  }, [mode, hasToc, showReadingProgress, sectionKey]);

  const handleTocClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, id: string) => {
      if (mode !== "preview") return;
      const root = rootRef.current;
      const scroller = root?.closest(
        "[data-blog-reading-scroll]"
      ) as HTMLElement | null;
      const target = root?.querySelector<HTMLElement>(
        `[data-blog-section="${id}"]`
      );
      if (!root || !scroller || !target) return;

      event.preventDefault();
      const targetRect = target.getBoundingClientRect();
      const scrollRect = scroller.getBoundingClientRect();
      const top =
        targetRect.top - scrollRect.top + scroller.scrollTop - 24;
      scroller.scrollTo({
        top,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    },
    [mode]
  );

  return (
    <div ref={rootRef} className={`blog-reading blog-reading--${mode}`}>
      {showReadingProgress && (
        <div className="blog-reading-progress">
          <div
            ref={progressRef}
            className="blog-reading-progress-bar"
            role="progressbar"
            aria-label="Reading progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={0}
          />
        </div>
      )}

      <div className="blog-reading-layout">
        {mode === "preview" && hasToc && (
          <details className="blog-toc-inline" open>
            <summary className="blog-toc-inline-summary">
              <span className="inline-flex items-center gap-1.5">
                <List className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                On this page
              </span>
              <span className="text-gray-500">
                {sections.length} sections
              </span>
            </summary>
            <nav aria-label="Table of contents" className="blog-toc-inline-nav">
              <TableOfContentsList
                sections={sections}
                activeId={resolvedActiveId}
                onNavigate={handleTocClick}
              />
            </nav>
          </details>
        )}

        {hasToc && (
          <aside className="blog-toc-rail">
            <nav className="blog-toc-sticky" aria-label="Table of contents">
              <p className="blog-toc-heading">On this page</p>
              <TableOfContentsList
                sections={sections}
                activeId={resolvedActiveId}
              />
            </nav>
          </aside>
        )}

        <div ref={articleRef} className="blog-article">
          {parsed.intro.trim() !== "" && (
            <div className="blog-article-intro">
              <MarkdownBody content={parsed.intro} />
            </div>
          )}

          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              data-blog-section={section.id}
              className="blog-article-section"
            >
              <MarkdownBody content={section.markdown} />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
