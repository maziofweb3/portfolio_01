"use client";

import { useEffect, useRef, useState } from "react";

export type ThemePointerVariant = "editorial" | "workbench" | "print";
type PointerState = "default" | "interactive" | "text";

const TEXT_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]):not([type="color"]), textarea, [contenteditable="true"], [contenteditable=""]';

const INTERACTIVE_SELECTOR =
  'a[href], button:not(:disabled), [role="button"]:not([aria-disabled="true"]), select:not(:disabled), summary, label[for], [tabindex]:not([tabindex="-1"])';

function classifyTarget(target: Element | null): PointerState {
  if (!target?.closest) return "default";
  if (target.closest(TEXT_SELECTOR)) return "text";
  if (target.closest(INTERACTIVE_SELECTOR)) return "interactive";
  return "default";
}

export function ThemePointer({ variant }: { variant: ThemePointerVariant }) {
  const [enabled, setEnabled] = useState(false);
  const tipRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const hasRing = variant === "editorial" || variant === "print";

  useEffect(() => {
    const finePointer = window.matchMedia("(any-pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () =>
      setEnabled(finePointer.matches && !reducedMotion.matches);

    const onFirstMouse = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && !reducedMotion.matches) {
        setEnabled(true);
      }
    };

    update();
    finePointer.addEventListener("change", update);
    reducedMotion.addEventListener("change", update);
    window.addEventListener("pointermove", onFirstMouse, { passive: true });

    return () => {
      finePointer.removeEventListener("change", update);
      reducedMotion.removeEventListener("change", update);
      window.removeEventListener("pointermove", onFirstMouse);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const tip = tipRef.current;
    const ring = ringRef.current;
    if (!tip) return;

    document.documentElement.classList.add("custom-cursor-enabled");

    const state = {
      x: -100,
      y: -100,
      ringX: -100,
      ringY: -100,
      visible: false,
      pointerState: "default" as PointerState,
      pressed: false,
      raf: 0,
      lastFrame: 0,
      active: true,
    };

    const setAttr = (name: "visible" | "state" | "pressed", value: string) => {
      tip.dataset[name] = value;
      if (ring) ring.dataset[name] = value;
    };

    const setVisible = (visible: boolean) => {
      if (state.visible === visible) return;
      state.visible = visible;
      setAttr("visible", visible ? "true" : "false");
    };

    const setPointerState = (next: PointerState) => {
      if (state.pointerState === next) return;
      state.pointerState = next;
      setAttr("state", next);
    };

    const setPressed = (pressed: boolean) => {
      if (state.pressed === pressed) return;
      state.pressed = pressed;
      setAttr("pressed", pressed ? "true" : "false");
    };

    const tickRing = (now: number) => {
      state.raf = 0;
      if (!state.active || document.hidden || !ring) return;

      const dt = state.lastFrame ? Math.min(now - state.lastFrame, 64) : 16.67;
      state.lastFrame = now;

      // Fast, quiet settling glide for the optional outer ring.
      const alpha = 1 - Math.pow(1 - 0.28, dt / 16.67);
      state.ringX += (state.x - state.ringX) * alpha;
      state.ringY += (state.y - state.ringY) * alpha;

      const settled =
        Math.abs(state.x - state.ringX) < 0.08 &&
        Math.abs(state.y - state.ringY) < 0.08;

      if (settled) {
        state.ringX = state.x;
        state.ringY = state.y;
      }

      ring.style.transform = `translate3d(${state.ringX}px, ${state.ringY}px, 0)`;

      if (settled) {
        state.lastFrame = 0;
        return;
      }

      state.raf = requestAnimationFrame(tickRing);
    };

    const scheduleRing = () => {
      if (!hasRing || !ring || state.raf || !state.active || document.hidden) {
        return;
      }
      state.raf = requestAnimationFrame(tickRing);
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        setVisible(false);
        return;
      }

      state.x = event.clientX;
      state.y = event.clientY;
      tip.style.transform = `translate3d(${state.x}px, ${state.y}px, 0)`;

      if (!state.visible) {
        state.ringX = state.x;
        state.ringY = state.y;
        if (ring) {
          ring.style.transform = `translate3d(${state.ringX}px, ${state.ringY}px, 0)`;
        }
        setVisible(true);
      } else {
        scheduleRing();
      }
    };

    const handleOver = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      setPointerState(classifyTarget(event.target as Element | null));
    };

    const handleDown = (event: PointerEvent) => {
      if (event.pointerType === "touch" || event.button !== 0) return;
      setPressed(true);
    };

    const handleUp = () => setPressed(false);
    const handleHide = () => {
      setVisible(false);
      setPressed(false);
    };
    const handleEnter = () => setVisible(true);

    const handleVisibility = () => {
      if (document.hidden && state.raf) {
        cancelAnimationFrame(state.raf);
        state.raf = 0;
        state.lastFrame = 0;
      }
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerover", handleOver, { passive: true });
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", handleUp, { passive: true });
    window.addEventListener("pointercancel", handleUp, { passive: true });
    window.addEventListener("blur", handleHide);
    document.documentElement.addEventListener("pointerleave", handleHide);
    document.documentElement.addEventListener("pointerenter", handleEnter);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      state.active = false;
      if (state.raf) cancelAnimationFrame(state.raf);

      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerover", handleOver);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
      window.removeEventListener("blur", handleHide);
      document.documentElement.removeEventListener("pointerleave", handleHide);
      document.documentElement.removeEventListener("pointerenter", handleEnter);
      document.removeEventListener("visibilitychange", handleVisibility);

      document.documentElement.classList.remove("custom-cursor-enabled");
    };
  }, [enabled, hasRing, variant]);

  if (!enabled) return null;

  return (
    <>
      {hasRing && (
        <div
          ref={ringRef}
          className={`theme-pointer theme-pointer--${variant} theme-pointer-ring`}
          data-visible="false"
          data-state="default"
          data-pressed="false"
          aria-hidden="true"
        >
          <span className="theme-pointer-ring-inner" />
        </div>
      )}

      <div
        ref={tipRef}
        className={`theme-pointer theme-pointer--${variant} theme-pointer-tip`}
        data-visible="false"
        data-state="default"
        data-pressed="false"
        aria-hidden="true"
      >
        {variant === "editorial" && (
          <>
            <span className="tp-ed-dot" />
            <span className="tp-ed-caret" />
          </>
        )}

        {variant === "workbench" && (
          <div className="tp-wb-wrap">
            {/* Default precision crosshair */}
            <svg
              className="tp-wb-crosshair"
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
            >
              <g
                stroke="#0B0D0E"
                strokeWidth="3"
                strokeLinecap="square"
                opacity="0.7"
              >
                <path d="M10 2V6M10 14V18M2 10H6M14 10H18" />
              </g>
              <g stroke="#9AC79A" strokeWidth="1.25" strokeLinecap="square">
                <path d="M10 2V6M10 14V18M2 10H6M14 10H18" />
              </g>
              <rect x="9" y="9" width="2" height="2" fill="#E8EBEB" />
            </svg>

            {/* Interactive corner brackets */}
            <svg
              className="tp-wb-brackets"
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
            >
              <g stroke="#0B0D0E" strokeWidth="3" opacity="0.7">
                <path d="M7 2H2V7M15 2H20V7M7 20H2V15M15 20H20V15" />
              </g>
              <g stroke="#9AC79A" strokeWidth="1.5">
                <path d="M7 2H2V7M15 2H20V7M7 20H2V15M15 20H20V15" />
              </g>
              <rect x="10" y="10" width="2" height="2" fill="#9AC79A" />
            </svg>

            {/* Text input block caret */}
            <span className="tp-wb-caret" />
          </div>
        )}

        {variant === "print" && (
          <>
            <span className="tp-pr-nib" />
            <svg
              className="tp-pr-ibeam"
              width="9"
              height="20"
              viewBox="0 0 9 20"
              fill="none"
            >
              <path
                d="M2 1.5H7M4.5 1.5V18.5M2 18.5H7"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="square"
              />
            </svg>
          </>
        )}
      </div>
    </>
  );
}
