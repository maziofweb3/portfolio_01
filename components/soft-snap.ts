"use client";

import { useEffect, type RefObject } from "react";

type SoftSnapOptions = {
  /** CSS selector for the snap targets, queried inside the document or root. */
  targetsSelector: string;
  /** Optional root that contains the targets (e.g. a blog article). */
  rootRef?: RefObject<HTMLElement | null>;
  /** Explicit scroller. When omitted it is detected from rootRef, else window. */
  scroller?: HTMLElement | null;
  enabled?: boolean;
};

const SNAP_MIN_MS = 960;
const SNAP_MAX_MS = 1280;
const CHUNK_MIN_MS = 520;
const CHUNK_MAX_MS = 760;
const GESTURE_COOLDOWN_MS = 140;
const TOLERANCE_PX = 16;
const TALL_SECTION_STEP = 0.6;
// Treat a section as "tall" only when meaningfully more content remains below
// the viewport; small padding overflow should still snap to the next section.
const TALL_REMAINDER_RATIO = 0.12;

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function prefersReducedMotion() {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function findScrollParent(root: HTMLElement | null) {
  let parent = root?.parentElement ?? null;
  while (parent) {
    const style = window.getComputedStyle(parent);
    if (
      (style.overflowY === "auto" || style.overflowY === "scroll") &&
      parent.scrollHeight > parent.clientHeight + 1
    ) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return null;
}

function isEditableTarget(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el || typeof el.closest !== "function") return false;
  return Boolean(
    el.closest(
      "input, textarea, select, [contenteditable='true'], [data-soft-snap-ignore='true']"
    )
  );
}

/**
 * Gentle, one-section-at-a-time snapping for desktop wheel/trackpad and
 * keyboard scrolling. Extra wheel input while an animation is running is
 * swallowed, so a single gesture can never skip a section. Touch devices and
 * reduced-motion users keep native CSS snapping.
 */
export function useSoftSnap({
  targetsSelector,
  rootRef,
  scroller,
  enabled = true,
}: SoftSnapOptions) {
  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;
    // Touch scrolling keeps the native CSS snap + scroll-snap-stop: always.
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (prefersReducedMotion()) return;

    const container = rootRef?.current ?? null;
    const resolvedScroller =
      scroller !== undefined ? scroller : findScrollParent(container);
    const isWindow = !resolvedScroller;
    const scrollRoot = resolvedScroller ?? document.documentElement;

    scrollRoot.classList.add("soft-snap-active");

    let raf = 0;
    let animating = false;
    let cooldownUntil = 0;

    const getScrollTop = () =>
      isWindow ? window.scrollY : resolvedScroller!.scrollTop;
    const getViewportHeight = () =>
      isWindow ? window.innerHeight : resolvedScroller!.clientHeight;
    const getViewportTop = () =>
      isWindow ? 0 : resolvedScroller!.getBoundingClientRect().top;
    const getMaxScroll = () =>
      isWindow
        ? Math.max(
            0,
            document.documentElement.scrollHeight - window.innerHeight
          )
        : Math.max(
            0,
            resolvedScroller!.scrollHeight - resolvedScroller!.clientHeight
          );
    const setScrollTop = (value: number) => {
      const clamped = Math.max(0, Math.min(getMaxScroll(), value));
      if (isWindow) {
        window.scrollTo({ top: clamped, behavior: "auto" });
      } else {
        resolvedScroller!.scrollTop = clamped;
      }
    };
    const getScrollPadding = () => {
      const style = window.getComputedStyle(scrollRoot);
      const value = parseFloat(style.scrollPaddingTop || "0");
      return Number.isFinite(value) ? value : 0;
    };

    const readTargets = () => {
      const scope: ParentNode = container ?? document;
      const elements = Array.from(
        scope.querySelectorAll<HTMLElement>(targetsSelector)
      );
      const viewportTop = getViewportTop();
      const scrollTop = getScrollTop();
      const padding = getScrollPadding();
      return elements
        .filter((element) => element.getClientRects().length > 0)
        .map((element) => {
          const rect = element.getBoundingClientRect();
          const contentTop = rect.top - viewportTop + scrollTop;
          const contentBottom = contentTop + rect.height;
          return {
            element,
            top: Math.max(0, contentTop - padding),
            bottom: Math.max(0, contentBottom),
            noSnap: element.dataset.snap === "false",
          };
        })
        .sort((a, b) => a.top - b.top);
    };

    const animateTo = (target: number, duration: number) => {
      const start = getScrollTop();
      const end = Math.max(0, Math.min(getMaxScroll(), target));
      const distance = Math.abs(end - start);
      if (distance < 2) return;

      const startedAt = performance.now();
      animating = true;

      const frame = (now: number) => {
        const progress = Math.min(1, (now - startedAt) / duration);
        setScrollTop(start + (end - start) * easeInOutCubic(progress));
        if (progress < 1) {
          raf = requestAnimationFrame(frame);
        } else {
          raf = 0;
          animating = false;
          cooldownUntil = performance.now() + GESTURE_COOLDOWN_MS;
        }
      };
      raf = requestAnimationFrame(frame);
    };

    const snapDuration = (distance: number) =>
      Math.max(SNAP_MIN_MS, Math.min(SNAP_MAX_MS, 900 + distance * 0.18));

    const chunkDuration = (distance: number) =>
      Math.max(CHUNK_MIN_MS, Math.min(CHUNK_MAX_MS, 440 + distance * 0.16));

    const step = (direction: 1 | -1) => {
      const targets = readTargets();
      if (targets.length === 0) return false;

      const scrollTop = getScrollTop();
      const viewportHeight = getViewportHeight();
      const maxScroll = getMaxScroll();

      let currentIndex = -1;
      for (let i = 0; i < targets.length; i++) {
        if (targets[i].top <= scrollTop + TOLERANCE_PX) currentIndex = i;
        else break;
      }

      if (direction === 1) {
        if (currentIndex >= 0 && targets[currentIndex].noSnap) {
          // Explicit no-snap sections scroll freely with native wheel input.
          return false;
        }
        if (currentIndex === -1) {
          const first = targets[0];
          const distance = first.top - scrollTop;
          // Let the article header scroll naturally until the first section
          // is close, then ease into it.
          if (distance <= 0 || distance > viewportHeight * 0.85) return false;
          animateTo(first.top, snapDuration(distance));
          return true;
        }

        const current = targets[currentIndex];
        const next = targets[currentIndex + 1];
        const remaining = current.bottom - (scrollTop + viewportHeight);

        // Long section still being read: move a comfortable chunk and stop
        // before the next section so nothing is skipped.
        if (remaining > Math.max(32, viewportHeight * TALL_REMAINDER_RATIO)) {
          const target = Math.min(
            current.bottom - viewportHeight,
            scrollTop + viewportHeight * TALL_SECTION_STEP,
            next ? next.top : maxScroll,
            maxScroll
          );
          const clamped = Math.max(scrollTop + 24, target);
          if (clamped > scrollTop + 2) {
            animateTo(clamped, chunkDuration(clamped - scrollTop));
            return true;
          }
        }

        if (!next) return false;
        animateTo(next.top, snapDuration(next.top - scrollTop));
        return true;
      }

      if (currentIndex === -1) return false;
      const current = targets[currentIndex];
      const currentHeight = current.bottom - current.top;

      if (current.noSnap) {
        if (scrollTop > current.top + TOLERANCE_PX) return false;
        const previous = targets[currentIndex - 1];
        if (!previous) return false;
        animateTo(previous.top, snapDuration(scrollTop - previous.top));
        return true;
      }

      if (scrollTop > current.top + TOLERANCE_PX) {
        if (currentHeight > viewportHeight) {
          const target = Math.max(
            current.top,
            scrollTop - viewportHeight * TALL_SECTION_STEP
          );
          animateTo(target, chunkDuration(scrollTop - target));
          return true;
        }
        animateTo(current.top, snapDuration(scrollTop - current.top));
        return true;
      }

      const previous = targets[currentIndex - 1];
      if (!previous) return false;
      animateTo(previous.top, snapDuration(scrollTop - previous.top));
      return true;
    };

    const scrollableAncestorCanConsume = (
      target: EventTarget | null,
      deltaY: number
    ) => {
      let el = target as HTMLElement | null;
      while (el && el !== document.body && el !== document.documentElement) {
        if (el === resolvedScroller) break;
        const style = window.getComputedStyle(el);
        if (
          (style.overflowY === "auto" || style.overflowY === "scroll") &&
          el.scrollHeight > el.clientHeight + 1
        ) {
          const atTop = el.scrollTop <= 0;
          const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
          if ((deltaY > 0 && !atBottom) || (deltaY < 0 && !atTop)) {
            return true;
          }
        }
        el = el.parentElement;
      }
      return false;
    };

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) return;
      if (Math.abs(event.deltaY) < 1) return;
      if (isEditableTarget(event.target)) return;
      if (resolvedScroller && !resolvedScroller.contains(event.target as Node)) {
        return;
      }

      if (animating || performance.now() < cooldownUntil) {
        event.preventDefault();
        return;
      }

      if (scrollableAncestorCanConsume(event.target, event.deltaY)) return;

      const direction = event.deltaY > 0 ? 1 : -1;
      if (step(direction)) event.preventDefault();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;
      let direction: 1 | -1 | null = null;
      if (event.key === "ArrowDown" || event.key === "PageDown") direction = 1;
      if (event.key === "ArrowUp" || event.key === "PageUp") direction = -1;
      if (!direction) return;

      if (animating || performance.now() < cooldownUntil) {
        event.preventDefault();
        return;
      }
      if (step(direction)) event.preventDefault();
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      scrollRoot.classList.remove("soft-snap-active");
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [enabled, targetsSelector, rootRef, scroller]);
}
