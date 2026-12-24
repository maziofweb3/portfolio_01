"use client";

import { useEffect, useRef } from "react";

const GRID_SIZE = 22.5;
const HOVER_RADIUS = 74.88;
// Anchor the ripple to the hover radius so the two always stay in sync.
const RIPPLE_MAX_RADIUS = HOVER_RADIUS;
const RIPPLE_TRAIL = RIPPLE_MAX_RADIUS * 0.14;
const RIPPLE_DURATION = 1150;
const PURPLE = "139, 92, 246";

interface Ripple {
  x: number;
  y: number;
  start: number;
}

/**
 * Stationary CSS grid with a small canvas overlay that lights up only the grid
 * edges and vertices near the pointer, plus water-like ripples on click. The
 * grid never moves; only dirty regions are cleared and the few nearby segments
 * are redrawn. When the pointer is idle and no ripple is running, no frames run.
 */
export default function GridBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let pointerX = -1000;
    let pointerY = -1000;
    let lastHoverX = -1000;
    let lastHoverY = -1000;
    let active = false;
    const ripples: Ripple[] = [];

    const clearArea = (cx: number, cy: number, radius: number) => {
      if (cx < 0 || cy < 0) return;
      const pad = radius + 20;
      ctx.clearRect(cx - pad, cy - pad, pad * 2, pad * 2);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastHoverX = -1000;
      lastHoverY = -1000;
      if (active || ripples.length > 0) schedule();
    };

    const edgeGradient = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      alpha: number
    ) => {
      const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
      gradient.addColorStop(0, `rgba(${PURPLE}, 0)`);
      gradient.addColorStop(0.5, `rgba(${PURPLE}, ${alpha})`);
      gradient.addColorStop(1, `rgba(${PURPLE}, 0)`);
      return gradient;
    };

    const drawHover = () => {
      if (!active) {
        lastHoverX = -1000;
        lastHoverY = -1000;
        return;
      }

      const radiusSq = HOVER_RADIUS * HOVER_RADIUS;
      const minCol = Math.floor((pointerX - HOVER_RADIUS) / GRID_SIZE);
      const maxCol = Math.ceil((pointerX + HOVER_RADIUS) / GRID_SIZE);
      const minRow = Math.floor((pointerY - HOVER_RADIUS) / GRID_SIZE);
      const maxRow = Math.ceil((pointerY + HOVER_RADIUS) / GRID_SIZE);

      // Stationary vertical edges near the pointer, fading out both ways
      // from the pointer's horizontal centerline.
      for (let col = minCol; col <= maxCol; col++) {
        const gx = col * GRID_SIZE;
        const dx = Math.abs(gx - pointerX);
        if (dx >= HOVER_RADIUS) continue;

        const half = Math.sqrt(radiusSq - dx * dx);
        const intensity = Math.pow(1 - dx / HOVER_RADIUS, 1.35);
        const top = pointerY - half;
        const bottom = pointerY + half;

        ctx.beginPath();
        ctx.moveTo(gx, top);
        ctx.lineTo(gx, bottom);
        ctx.strokeStyle = edgeGradient(gx, top, gx, bottom, 0.2 * intensity);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = edgeGradient(gx, top, gx, bottom, 0.9 * intensity);
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }

      // Stationary horizontal edges near the pointer, fading out both ways
      // from the pointer's vertical centerline.
      for (let row = minRow; row <= maxRow; row++) {
        const gy = row * GRID_SIZE;
        const dy = Math.abs(gy - pointerY);
        if (dy >= HOVER_RADIUS) continue;

        const half = Math.sqrt(radiusSq - dy * dy);
        const intensity = Math.pow(1 - dy / HOVER_RADIUS, 1.35);
        const left = pointerX - half;
        const right = pointerX + half;

        ctx.beginPath();
        ctx.moveTo(left, gy);
        ctx.lineTo(right, gy);
        ctx.strokeStyle = edgeGradient(left, gy, right, gy, 0.2 * intensity);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = edgeGradient(left, gy, right, gy, 0.9 * intensity);
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }

      // Stationary vertices (grid intersections) near the pointer.
      for (let row = minRow; row <= maxRow; row++) {
        const gy = row * GRID_SIZE;
        for (let col = minCol; col <= maxCol; col++) {
          const gx = col * GRID_SIZE;
          const dx = gx - pointerX;
          const dy = gy - pointerY;
          const distSq = dx * dx + dy * dy;
          if (distSq >= radiusSq) continue;

          const intensity = Math.pow(
            1 - Math.sqrt(distSq) / HOVER_RADIUS,
            1.5
          );
          ctx.beginPath();
          ctx.arc(gx, gy, 0.5 + intensity, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${PURPLE}, ${0.25 + intensity * 0.75})`;
          ctx.shadowBlur = 5 * intensity;
          ctx.shadowColor = `rgb(${PURPLE})`;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      lastHoverX = pointerX;
      lastHoverY = pointerY;
    };

    // Water-like ripple: a fast leading crest with two trailing crests that
    // fade as the ring expands and as distance grows.
    const rippleAlpha = (distance: number, progress: number) => {
      const front = RIPPLE_MAX_RADIUS * (1 - Math.pow(1 - progress, 2));
      const fade =
        Math.pow(1 - progress, 0.85) /
        (1 + distance / (RIPPLE_MAX_RADIUS * 1.4));
      let amplitude = 0;

      for (let k = 0; k < 3; k++) {
        const ring = front - k * RIPPLE_TRAIL;
        if (ring <= 0) continue;

        const sigma =
          RIPPLE_MAX_RADIUS * (0.043 + progress * 0.027 + k * 0.01);
        const diff = distance - ring;
        amplitude +=
          Math.exp(-(diff * diff) / (2 * sigma * sigma)) *
          Math.pow(0.55, k);
      }

      return Math.min(1, amplitude * fade * 1.15);
    };

    const drawRipples = (now: number) => {
      for (const ripple of ripples) {
        const progress = (now - ripple.start) / RIPPLE_DURATION;
        if (progress >= 1) continue;

        const front = RIPPLE_MAX_RADIUS * (1 - Math.pow(1 - progress, 2));
        const visibleRadius = Math.min(
          RIPPLE_MAX_RADIUS,
          front + RIPPLE_TRAIL
        );
        const radiusSq = visibleRadius * visibleRadius;
        const minCol = Math.floor(
          (ripple.x - visibleRadius) / GRID_SIZE
        );
        const maxCol = Math.ceil((ripple.x + visibleRadius) / GRID_SIZE);
        const minRow = Math.floor(
          (ripple.y - visibleRadius) / GRID_SIZE
        );
        const maxRow = Math.ceil((ripple.y + visibleRadius) / GRID_SIZE);
        const steps = 18;

        // Vertical grid edges within the ripple.
        for (let col = minCol; col <= maxCol; col++) {
          const gx = col * GRID_SIZE;
          const dx = gx - ripple.x;
          if (Math.abs(dx) >= visibleRadius) continue;

          const half = Math.sqrt(radiusSq - dx * dx);
          const top = ripple.y - half;
          const bottom = ripple.y + half;
          const glow = ctx.createLinearGradient(gx, top, gx, bottom);
          const core = ctx.createLinearGradient(gx, top, gx, bottom);
          let visible = false;

          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const y = top + (bottom - top) * t;
            const alpha = rippleAlpha(Math.hypot(dx, y - ripple.y), progress);
            if (alpha > 0.01) visible = true;
            glow.addColorStop(t, `rgba(${PURPLE}, ${0.24 * alpha})`);
            core.addColorStop(t, `rgba(${PURPLE}, ${0.95 * alpha})`);
          }

          if (!visible) continue;

          ctx.beginPath();
          ctx.moveTo(gx, top);
          ctx.lineTo(gx, bottom);
          ctx.strokeStyle = glow;
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.strokeStyle = core;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Horizontal grid edges within the ripple.
        for (let row = minRow; row <= maxRow; row++) {
          const gy = row * GRID_SIZE;
          const dy = gy - ripple.y;
          if (Math.abs(dy) >= visibleRadius) continue;

          const half = Math.sqrt(radiusSq - dy * dy);
          const left = ripple.x - half;
          const right = ripple.x + half;
          const glow = ctx.createLinearGradient(left, gy, right, gy);
          const core = ctx.createLinearGradient(left, gy, right, gy);
          let visible = false;

          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const x = left + (right - left) * t;
            const alpha = rippleAlpha(Math.hypot(x - ripple.x, dy), progress);
            if (alpha > 0.01) visible = true;
            glow.addColorStop(t, `rgba(${PURPLE}, ${0.24 * alpha})`);
            core.addColorStop(t, `rgba(${PURPLE}, ${0.95 * alpha})`);
          }

          if (!visible) continue;

          ctx.beginPath();
          ctx.moveTo(left, gy);
          ctx.lineTo(right, gy);
          ctx.strokeStyle = glow;
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.strokeStyle = core;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Vertices inside the ripple.
        for (let row = minRow; row <= maxRow; row++) {
          const gy = row * GRID_SIZE;
          for (let col = minCol; col <= maxCol; col++) {
            const gx = col * GRID_SIZE;
            const dx = gx - ripple.x;
            const dy = gy - ripple.y;
            if (dx * dx + dy * dy >= radiusSq) continue;

            const alpha = rippleAlpha(
              Math.sqrt(dx * dx + dy * dy),
              progress
            );
            if (alpha <= 0.01) continue;

            ctx.beginPath();
            ctx.arc(gx, gy, 1 + alpha * 2.8, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${PURPLE}, ${0.25 + alpha * 0.75})`;
            ctx.shadowBlur = 12 * alpha;
            ctx.shadowColor = `rgb(${PURPLE})`;
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
      }
    };

    const paint = (now = performance.now()) => {
      frame = 0;

      clearArea(lastHoverX, lastHoverY, HOVER_RADIUS);
      for (const ripple of ripples) {
        clearArea(ripple.x, ripple.y, RIPPLE_MAX_RADIUS);
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].start >= RIPPLE_DURATION) {
          ripples.splice(i, 1);
        }
      }

      drawHover();
      if (ripples.length > 0) {
        drawRipples(now);
        schedule();
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const handleMove = (event: PointerEvent) => {
      // Touch has no hover; only the tap ripple should draw on coarse devices.
      if (coarsePointer || event.pointerType === "touch") return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      active = true;
      schedule();
    };

    const handleDown = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      const isTouch = event.pointerType === "touch";
      if (!isTouch && event.button !== 0) return;
      if (isTouch) active = false;
      ripples.push({
        x: event.clientX,
        y: event.clientY,
        start: performance.now(),
      });
      if (ripples.length > 4) ripples.shift();
      schedule();
    };

    const handleLeave = () => {
      active = false;
      pointerX = -1000;
      pointerY = -1000;
      schedule();
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("orientationchange", resize, { passive: true });
    if (!coarsePointer) {
      window.addEventListener("pointermove", handleMove, { passive: true });
    }
    window.addEventListener("pointerdown", handleDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", handleLeave);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", resize);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden className="grid-background">
      <div className="grid-background-static" />
      <canvas ref={canvasRef} className="grid-background-highlight" />
    </div>
  );
}
