"use client";

import React, { useEffect, useRef, useState } from "react";
import { OptimizedLineCanvas } from "./optimized-line-canvas";

interface CustomCursorProps {
  size?: number;
}

type FragmentType = "topEdge" | "leftEdge" | "rightEdge" | "centerDot";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, label, [tabindex], [onclick]';
const FRAGMENT_SIZE = 32;
const FRAGMENT_DURATION = 320;
const DEFAULT_ROTATION = -30;

const HAND_PATHS: Array<{ d: string; palm?: boolean }> = [
  {
    d: "M8 14c0-2 1.5-3 3-3s3 1 3 3v4c0 1-1 2-2 2h-2c-1 0-2-1-2-2v-4z",
    palm: true,
  },
  { d: "M8 14c-1-1-2-1-3 0s-1 2 0 3l2 2" },
  { d: "M9 14v-4c0-1 1-2 2-2s2 1 2 2v4" },
  { d: "M11 14v-5c0-1 1-2 2-2s2 1 2 2v5" },
  { d: "M13 14v-4c0-1 1-2 2-2s2 1 2 2v4" },
  {
    d: "M15 14v-3c0-1 1-1.5 1.5-1.5s1.5 0.5 1.5 1.5v3",
  },
];

function fragmentMarkup(type: FragmentType, color: string): string {
  const s = FRAGMENT_SIZE;
  const cx = s / 2;
  const cy = s / 2;
  const width = s * 0.6;
  const height = s * 0.6;

  if (type === "centerDot") {
    return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" style="display:block;overflow:visible"><circle cx="${cx}" cy="${cy}" r="5" fill="${color}" opacity="0.22"/><circle cx="${cx}" cy="${cy}" r="2" fill="${color}"/></svg>`;
  }

  let coords: string;
  if (type === "topEdge") {
    coords = `x1="${cx - width / 3}" y1="${cy - height / 3}" x2="${cx + width / 3}" y2="${cy - height / 3}"`;
  } else if (type === "leftEdge") {
    coords = `x1="${cx - width / 3}" y1="${cy - height / 3}" x2="${cx - width / 6}" y2="${cy + height / 2}"`;
  } else {
    coords = `x1="${cx + width / 3}" y1="${cy - height / 3}" x2="${cx + width / 6}" y2="${cy + height / 2}"`;
  }

  // Layered translucent glow stroke instead of an SVG drop-shadow filter.
  return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" style="display:block;overflow:visible"><line ${coords} stroke="${color}" stroke-width="6" opacity="0.22" stroke-linecap="round"/><line ${coords} stroke="${color}" stroke-width="2" stroke-linecap="round"/></svg>`;
}

export const CustomCursor: React.FC<CustomCursorProps> = ({ size = 32 }) => {
  const [enabled, setEnabled] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const rotorRef = useRef<HTMLDivElement>(null);
  const fragmentLayerRef = useRef<HTMLDivElement>(null);

  // Only enable on fine pointers and when the visitor has not asked for reduced motion.
  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () =>
      setEnabled(finePointer.matches && !reducedMotion.matches);

    update();
    finePointer.addEventListener("change", update);
    reducedMotion.addEventListener("change", update);

    return () => {
      finePointer.removeEventListener("change", update);
      reducedMotion.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const root = rootRef.current;
    const rotor = rotorRef.current;
    const layer = fragmentLayerRef.current;
    if (!root || !rotor || !layer) return;

    document.documentElement.classList.add("custom-cursor-enabled");

    const offset = -size / 2;
    const state = {
      x: -size,
      y: -size,
      targetX: -size,
      targetY: -size,
      rotation: DEFAULT_ROTATION,
      targetRotation: DEFAULT_ROTATION,
      lastClientX: 0,
      lastClientY: 0,
      hasClient: false,
      visible: false,
      hovering: false,
      clicking: false,
      raf: 0,
      lastFrame: 0,
      idleTimer: 0,
      hideCursorTimer: 0,
      active: true,
    };

    const applyTransform = () => {
      root.style.transform = `translate3d(${state.x}px, ${state.y}px, 0)`;
      rotor.style.transform = `rotate(${state.rotation}deg)`;
    };

    const setVisible = (visible: boolean) => {
      if (state.visible === visible) return;
      state.visible = visible;
      root.dataset.visible = visible ? "true" : "false";
    };

    const setHovering = (hovering: boolean) => {
      if (state.hovering === hovering) return;
      state.hovering = hovering;
      root.dataset.hover = hovering ? "true" : "false";
    };

    const setClicking = (clicking: boolean) => {
      if (state.clicking === clicking) return;
      state.clicking = clicking;
      root.dataset.clicking = clicking ? "true" : "false";
    };

    // Single rAF controller: interpolates position/rotation and writes one
    // transform straight to the DOM. Stops itself once everything settles.
    const tick = (now: number) => {
      state.raf = 0;
      if (!state.active || document.hidden) return;

      const dt = state.lastFrame ? Math.min(now - state.lastFrame, 64) : 16.67;
      state.lastFrame = now;

      const posAlpha = 1 - Math.pow(1 - 0.35, dt / 16.67);
      const rotAlpha = 1 - Math.pow(1 - 0.25, dt / 16.67);

      state.x += (state.targetX - state.x) * posAlpha;
      state.y += (state.targetY - state.y) * posAlpha;

      let rotDiff = state.targetRotation - state.rotation;
      if (rotDiff > 180) rotDiff -= 360;
      if (rotDiff < -180) rotDiff += 360;
      state.rotation += rotDiff * rotAlpha;

      const positionSettled =
        Math.abs(state.targetX - state.x) < 0.05 &&
        Math.abs(state.targetY - state.y) < 0.05;
      const rotationSettled = Math.abs(rotDiff) < 0.05;

      if (positionSettled) {
        state.x = state.targetX;
        state.y = state.targetY;
      }
      if (rotationSettled) state.rotation = state.targetRotation;

      applyTransform();

      if (positionSettled && rotationSettled) {
        state.lastFrame = 0;
        return;
      }

      state.raf = requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (state.raf || !state.active || document.hidden) return;
      state.raf = requestAnimationFrame(tick);
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      const targetX = event.clientX + offset;
      const targetY = event.clientY + offset;

      if (!state.visible) {
        state.x = targetX;
        state.y = targetY;
        state.targetX = targetX;
        state.targetY = targetY;
        applyTransform();
        setVisible(true);
      } else {
        const dx = state.hasClient ? event.clientX - state.lastClientX : 0;
        const dy = state.hasClient ? event.clientY - state.lastClientY : 0;

        if (Math.hypot(dx, dy) > 1.5) {
          state.targetRotation =
            Math.atan2(dy, dx) * (180 / Math.PI) + 90;
          window.clearTimeout(state.idleTimer);
          state.idleTimer = window.setTimeout(() => {
            state.targetRotation = DEFAULT_ROTATION;
            schedule();
          }, 100);
        }
      }

      state.lastClientX = event.clientX;
      state.lastClientY = event.clientY;
      state.hasClient = true;
      state.targetX = targetX;
      state.targetY = targetY;
      schedule();
    };

    const handleLeave = () => setVisible(false);

    const handleEnter = () => {
      setVisible(true);
      schedule();
    };

    const handleOver = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const target = event.target as Element | null;
      setHovering(!!target?.closest?.(INTERACTIVE_SELECTOR));
    };

    const spawnFragments = (clientX: number, clientY: number) => {
      const color = state.hovering ? "#3b82f6" : "#8b5cf6";
      const rotation = state.rotation;
      const cx = clientX;
      const cy = clientY;
      const half = FRAGMENT_SIZE / 2;
      const base = `translate3d(${cx - half}px, ${cy - half}px, 0)`;

      // Hide the main cursor while the fragments play.
      window.clearTimeout(state.hideCursorTimer);
      root.style.opacity = "0";
      state.hideCursorTimer = window.setTimeout(() => {
        root.style.opacity = "";
      }, FRAGMENT_DURATION + 20);

      const types: FragmentType[] = [
        "topEdge",
        "leftEdge",
        "rightEdge",
        "centerDot",
      ];

      types.forEach((type, index) => {
        const wrapper = document.createElement("div");
        wrapper.style.cssText =
          "position:fixed;left:0;top:0;pointer-events:none;will-change:transform,opacity;";
        wrapper.innerHTML = fragmentMarkup(type, color);
        layer.appendChild(wrapper);

        let frames: Keyframe[];

        if (type === "centerDot") {
          frames = [
            {
              transform: `${base} rotate(${rotation}deg) scale(0.3)`,
              opacity: 0.9,
            },
            {
              transform: `${base} rotate(${rotation}deg) scale(0.7)`,
              opacity: 0.55,
              offset: 0.5,
            },
            {
              transform: `${base} rotate(${rotation}deg) scale(0.3)`,
              opacity: 0,
            },
          ];
        } else {
          const angle =
            (index / 3) * Math.PI * 2 +
            (rotation * Math.PI) / 180 +
            (Math.random() - 0.5) * 0.4;
          const distance = 40 + Math.random() * 20;
          const dx = Math.cos(angle) * distance;
          const dy = Math.sin(angle) * distance;
          const endRotation = rotation + (Math.random() - 0.5) * 60;

          frames = [
            {
              transform: `${base} rotate(${rotation}deg) scale(0.8)`,
              opacity: 0.9,
            },
            {
              transform: `translate3d(${cx - half + dx}px, ${
                cy - half + dy
              }px, 0) rotate(${endRotation}deg) scale(1.2)`,
              opacity: 0.55,
              offset: 0.45,
            },
            {
              transform: `${base} rotate(${DEFAULT_ROTATION}deg) scale(0.8)`,
              opacity: 0,
            },
          ];
        }

        const remove = () => wrapper.remove();

        if (typeof wrapper.animate === "function") {
          const animation = wrapper.animate(frames, {
            duration: FRAGMENT_DURATION,
            easing: "ease-out",
            fill: "forwards",
          });
          animation.onfinish = remove;
        } else {
          window.setTimeout(remove, FRAGMENT_DURATION);
        }
      });
    };

    const handleDown = (event: PointerEvent) => {
      if (event.pointerType === "touch" || event.button !== 0) return;
      setClicking(true);
      spawnFragments(event.clientX, event.clientY);
    };

    const handleUp = () => setClicking(false);

    const handleVisibility = () => {
      if (document.hidden) {
        if (state.raf) {
          cancelAnimationFrame(state.raf);
          state.raf = 0;
        }
        state.lastFrame = 0;
      } else {
        schedule();
      }
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerover", handleOver, { passive: true });
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", handleUp, { passive: true });
    window.addEventListener("pointercancel", handleUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", handleLeave);
    document.documentElement.addEventListener("pointerenter", handleEnter);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      state.active = false;
      if (state.raf) cancelAnimationFrame(state.raf);
      window.clearTimeout(state.idleTimer);
      window.clearTimeout(state.hideCursorTimer);

      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerover", handleOver);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
      document.documentElement.removeEventListener(
        "pointerleave",
        handleLeave
      );
      document.documentElement.removeEventListener(
        "pointerenter",
        handleEnter
      );
      document.removeEventListener("visibilitychange", handleVisibility);

      document.documentElement.classList.remove("custom-cursor-enabled");
      layer.replaceChildren();
    };
  }, [enabled, size]);

  if (!enabled) return null;

  const triangleWidth = size * 0.7;
  const triangleHeight = size * 0.8;
  const trianglePoints = `${size / 2},${(size - triangleHeight) / 2} ${
    size / 2 - triangleWidth / 2
  },${(size + triangleHeight) / 2} ${size / 2 + triangleWidth / 2},${
    (size + triangleHeight) / 2
  }`;

  return (
    <>
      <div
        ref={rootRef}
        className="custom-cursor pointer-events-none fixed left-0 top-0 z-[9999]"
        style={{ width: size, height: size, willChange: "transform" }}
        data-visible="false"
        data-hover="false"
        data-clicking="false"
        aria-hidden
      >
        <div
          ref={rotorRef}
          className="absolute inset-0"
          style={{ willChange: "transform" }}
        >
          <div className="cursor-scale absolute inset-0">
            {/* Triangle cursor for non-interactive areas */}
            <div className="cursor-triangle absolute inset-0">
              <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                className="absolute inset-0 overflow-visible"
                aria-hidden
              >
                <polygon
                  points={trianglePoints}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={6}
                  opacity={0.22}
                  strokeLinejoin="round"
                />
                <polygon
                  points={trianglePoints}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              </svg>

              <OptimizedLineCanvas
                size={size}
                triangleWidth={triangleWidth}
                triangleHeight={triangleHeight}
              />
            </div>

            {/* Hand cursor for interactive elements */}
            <div className="cursor-hand absolute inset-0 flex items-center justify-center">
              <svg
                width={size * 1.4}
                height={size * 1.4}
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden
              >
                <g
                  stroke="currentColor"
                  strokeWidth={5}
                  opacity={0.22}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {HAND_PATHS.map((path, index) => (
                    <path key={index} d={path.d} fill="none" />
                  ))}
                </g>
                <g
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {HAND_PATHS.map((path, index) => (
                    <path
                      key={index}
                      d={path.d}
                      fill={
                        path.palm ? "rgba(59, 130, 246, 0.1)" : "none"
                      }
                    />
                  ))}
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Click fragments are appended here and removed by the Web Animations API. */}
      <div
        ref={fragmentLayerRef}
        className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
        aria-hidden
      />
    </>
  );
};
