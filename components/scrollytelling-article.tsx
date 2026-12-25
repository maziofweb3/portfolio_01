"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import { MarkdownBody } from "@/components/markdown-content";
import { useSoftSnap } from "@/components/soft-snap";
import { parseBlogArticle } from "@/lib/blog-sections";

// Wait for the slower media/content exit transition to finish before the
// layout collapses the media slot and recenters the text. Every extra media
// item adds a staggered exit delay, so allow for the full stack to finish.
const HIDE_COLLAPSE_DELAY_BASE_MS = 1250;
const MEDIA_STAGGER_MS = 180;
const REVEAL_SECTION_RATIO = 0.3;
const HIDE_SECTION_RATIO = 0.27;

function renderCaption(caption: string) {
  return caption.split(/(`[^`]+`)/g).map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

export default function ScrollytellingArticle({
  content,
}: {
  content: string;
}) {
  const parsed = useMemo(() => parseBlogArticle(content), [content]);
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const visibleRef = useRef<Record<string, boolean>>({});
  const revealedRef = useRef<Record<string, boolean>>({});
  const collapsedRef = useRef<Record<string, boolean>>({});
  const desiredRef = useRef<Record<string, boolean>>({});
  const timersRef = useRef<Map<string, number>>(new Map());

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
    targetsSelector: ".scrolly-intro, .scrolly-section",
    enabled:
      parsed.sections.some((section) => section.snap) ||
      (parsed.intro.trim() !== "" && parsed.sections.length > 0),
  });

  useEffect(() => {
    const root = rootRef.current;
    const nodes = root?.querySelectorAll<HTMLElement>("[data-scrolly-media]");
    if (!root || !nodes || nodes.length === 0) return;

    let cancelled = false;
    visibleRef.current = {};
    revealedRef.current = {};
    collapsedRef.current = {};
    desiredRef.current = {};
    setVisible({});
    setRevealed({});
    setCollapsed({});

    const mediaCountById: Record<string, number> = {};
    nodes.forEach((node) => {
      const id = node.dataset.scrollyMedia;
      if (!id) return;
      const count = Number(
        node.querySelector<HTMLElement>(".scrolly-media")?.dataset.count
      );
      mediaCountById[id] = Number.isFinite(count) && count > 0 ? count : 1;
    });

    const clearTimer = (id: string) => {
      const timer = timersRef.current.get(id);
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timersRef.current.delete(id);
      }
    };

    const clearAllTimers = () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current.clear();
    };

    const flushVisible = () => {
      if (!cancelled) setVisible({ ...visibleRef.current });
    };

    const flushRevealed = () => {
      if (!cancelled) setRevealed({ ...revealedRef.current });
    };

    const flushCollapsed = () => {
      if (!cancelled) setCollapsed({ ...collapsedRef.current });
    };

    const markAllVisible = () => {
      const all: Record<string, boolean> = {};
      nodes.forEach((node) => {
        const id = node.dataset.scrollyMedia;
        if (id) {
          all[id] = true;
          desiredRef.current[id] = true;
          revealedRef.current[id] = true;
        }
      });
      visibleRef.current = all;
      collapsedRef.current = {};
      flushVisible();
      flushRevealed();
      flushCollapsed();
    };

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (
      prefersReducedMotion ||
      typeof window.requestAnimationFrame !== "function"
    ) {
      markAllVisible();
      return () => {
        cancelled = true;
        clearAllTimers();
      };
    }

    // Find the real scrolling viewport: the CMS preview container or window.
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

    const show = (id: string) => {
      desiredRef.current[id] = true;
      clearTimer(id);

      if (collapsedRef.current[id]) {
        collapsedRef.current[id] = false;
        flushCollapsed();
        // Paint the restored split layout first so both the text offset and
        // hidden media start from their pre-entry state, then reveal.
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            if (cancelled || collapsedRef.current[id]) return;
            if (desiredRef.current[id] === false) return;
            if (revealedRef.current[id] !== true) {
              revealedRef.current[id] = true;
              flushRevealed();
            }
            if (visibleRef.current[id] !== true) {
              visibleRef.current[id] = true;
              flushVisible();
            }
          });
        });
        return;
      }

      if (visibleRef.current[id] !== true) {
        visibleRef.current[id] = true;
        flushVisible();
      }
      if (revealedRef.current[id] !== true) {
        revealedRef.current[id] = true;
        flushRevealed();
      }
    };

    const hide = (id: string) => {
      desiredRef.current[id] = false;

      if (visibleRef.current[id] !== false) {
        visibleRef.current[id] = false;
        flushVisible();
      }

      if (timersRef.current.has(id) || collapsedRef.current[id]) return;

      const count = mediaCountById[id] ?? 1;
      const collapseDelay =
        HIDE_COLLAPSE_DELAY_BASE_MS + (count - 1) * MEDIA_STAGGER_MS;
      const timer = window.setTimeout(() => {
        timersRef.current.delete(id);
        if (
          !cancelled &&
          desiredRef.current[id] === false &&
          visibleRef.current[id] === false
        ) {
          collapsedRef.current[id] = true;
          revealedRef.current[id] = false;
          flushCollapsed();
          flushRevealed();
        }
      }, collapseDelay);
      timersRef.current.set(id, timer);
    };

    const evaluate = () => {
      if (cancelled) return;
      const viewportTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const viewportHeight = scroller
        ? scroller.clientHeight
        : window.innerHeight;
      if (viewportHeight <= 0) return;
      const viewportBottom = viewportTop + viewportHeight;

      nodes.forEach((node) => {
        const id = node.dataset.scrollyMedia;
        if (!id) return;
        const rect = node.getBoundingClientRect();
        const visibleHeight = Math.max(
          0,
          Math.min(rect.bottom, viewportBottom) -
            Math.max(rect.top, viewportTop)
        );
        const ratio = visibleHeight / viewportHeight;
        const wanted = desiredRef.current[id] === true;

        if (!wanted) {
          if (ratio >= REVEAL_SECTION_RATIO) show(id);
        } else if (ratio < HIDE_SECTION_RATIO) {
          hide(id);
        }
      });
    };

    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        evaluate();
      });
    };

    // Measure the connected section's overlap with the scrolling viewport.
    // Media only starts when 30% of the viewport height shows its section.
    schedule();
    const listener: EventTarget = scroller ?? window;
    listener.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(schedule)
        : null;
    observer?.observe(root);
    if (scroller) observer?.observe(scroller);

    return () => {
      cancelled = true;
      if (frame) window.cancelAnimationFrame(frame);
      listener.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
      clearAllTimers();
    };
  }, [parsed]);

  const hasSections = parsed.sections.length > 0;

  return (
    <div ref={rootRef} className="blog-scrolly">
      {parsed.intro.trim() !== "" && (
        <div className="scrolly-intro" data-snap="true">
          <MarkdownBody content={parsed.intro} />
        </div>
      )}

      {hasSections &&
        parsed.sections.map((section) => {
          const mediaId = `scrolly-media-${section.id}`;
          const hasMedia = section.media.length > 0 && section.side !== null;
          const isMediaHidden = Boolean(hasMedia && collapsed[mediaId]);
          const isMediaActive = Boolean(hasMedia && revealed[mediaId]);

          return (
            <section
              key={section.id}
              id={section.id}
              className={`scrolly-section${
                hasMedia
                  ? ` has-media is-${section.side}${
                      isMediaActive ? " is-media-active" : ""
                    }`
                  : " is-centered"
              }${isMediaHidden ? " is-media-hidden" : ""}${
                section.snap ? "" : " is-no-snap"
              }`}
              data-side={hasMedia ? section.side ?? undefined : undefined}
              data-scrolly-media={hasMedia ? mediaId : undefined}
              data-snap={section.snap ? "true" : "false"}
            >
              <div className="scrolly-content">
                <MarkdownBody content={section.markdown} />
              </div>

              {hasMedia && (
                <aside
                  className={`scrolly-media${
                    visible[mediaId] ? " is-visible" : ""
                  }`}
                  data-side={section.side ?? undefined}
                  data-count={section.media.length}
                  aria-label="Section media"
                >
                  <div className="scrolly-media-stage">
                    {section.media.map((item, index) => (
                      <figure
                        key={`${item.url}-${index}`}
                        className="scrolly-media-card"
                        style={
                          {
                            "--scrolly-delay": `${
                              index * MEDIA_STAGGER_MS
                            }ms`,
                          } as CSSProperties
                        }
                      >
                        <div className="scrolly-media-frame">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.url}
                            alt={item.alt}
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                        {item.caption && (
                          <figcaption>{renderCaption(item.caption)}</figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                </aside>
              )}
            </section>
          );
        })}
    </div>
  );
}
