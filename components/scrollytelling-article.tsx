"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import { MarkdownBody } from "@/components/markdown-content";
import { parseBlogArticle } from "@/lib/blog-sections";

const HIDE_COLLAPSE_DELAY_MS = 720;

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
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const visibleRef = useRef<Record<string, boolean>>({});
  const collapsedRef = useRef<Record<string, boolean>>({});
  const desiredRef = useRef<Record<string, boolean>>({});
  const timersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const nodes = rootRef.current?.querySelectorAll<HTMLElement>(
      "[data-scrolly-media]"
    );
    if (!nodes || nodes.length === 0) return;

    let cancelled = false;
    visibleRef.current = {};
    collapsedRef.current = {};
    desiredRef.current = {};
    setVisible({});
    setCollapsed({});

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
        }
      });
      visibleRef.current = all;
      collapsedRef.current = {};
      flushVisible();
      flushCollapsed();
    };

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      markAllVisible();
      return () => {
        cancelled = true;
        clearAllTimers();
      };
    }

    const show = (id: string) => {
      desiredRef.current[id] = true;
      clearTimer(id);

      if (collapsedRef.current[id]) {
        collapsedRef.current[id] = false;
        flushCollapsed();
        // Let the media rail lay out again before starting its reveal transition.
        window.requestAnimationFrame(() => {
          if (cancelled || collapsedRef.current[id]) return;
          if (desiredRef.current[id] === false) return;
          if (visibleRef.current[id] !== true) {
            visibleRef.current[id] = true;
            flushVisible();
          }
        });
        return;
      }

      if (visibleRef.current[id] !== true) {
        visibleRef.current[id] = true;
        flushVisible();
      }
    };

    const hide = (id: string) => {
      desiredRef.current[id] = false;

      if (visibleRef.current[id] !== false) {
        visibleRef.current[id] = false;
        flushVisible();
      }

      if (timersRef.current.has(id) || collapsedRef.current[id]) return;

      const timer = window.setTimeout(() => {
        timersRef.current.delete(id);
        if (
          !cancelled &&
          desiredRef.current[id] === false &&
          visibleRef.current[id] === false
        ) {
          collapsedRef.current[id] = true;
          flushCollapsed();
        }
      }, HIDE_COLLAPSE_DELAY_MS);
      timersRef.current.set(id, timer);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.scrollyMedia;
          if (!id) continue;
          if (entry.isIntersecting) show(id);
          else hide(id);
        }
      },
      {
        threshold: 0,
        rootMargin: "-18% 0px -8% 0px",
      }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => {
      cancelled = true;
      observer.disconnect();
      clearAllTimers();
    };
  }, [parsed]);

  const hasSections = parsed.sections.length > 0;

  return (
    <div ref={rootRef} className="blog-scrolly">
      {parsed.intro.trim() !== "" && (
        <div className="scrolly-intro">
          <MarkdownBody content={parsed.intro} />
        </div>
      )}

      {hasSections &&
        parsed.sections.map((section) => {
          const mediaId = `scrolly-media-${section.id}`;
          const hasMedia = section.media.length > 0 && section.side !== null;
          const isMediaHidden = Boolean(hasMedia && collapsed[mediaId]);

          return (
            <section
              key={section.id}
              className={`scrolly-section${
                hasMedia
                  ? ` has-media is-${section.side}`
                  : " is-centered"
              }${isMediaHidden ? " is-media-hidden" : ""}`}
              data-side={hasMedia ? section.side ?? undefined : undefined}
              data-scrolly-media={hasMedia ? mediaId : undefined}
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
                  {section.media.map((item, index) => (
                    <figure
                      key={`${item.url}-${index}`}
                      className="scrolly-media-card"
                      style={
                        {
                          "--scrolly-delay": `${index * 120}ms`,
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
                </aside>
              )}
            </section>
          );
        })}
    </div>
  );
}
