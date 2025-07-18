import React, { useRef, useEffect, useState } from "react";
import { usePathname } from "next/navigation"; // App Router

function randomBetween(a: number, b: number) {
    return a + Math.random() * (b - a);
}

function getThemeColors() {
    // You can use a theme context/provider if available
    const theme = document.documentElement.dataset.theme || "light";
    const styles = getComputedStyle(document.documentElement);
    const bgColor = styles.getPropertyValue("--bg-color").trim() || (theme === "dark" ? "#07110d" : "#f9fafb");
    const shapeColors = (theme === "dark"
        ? ["#e0e7ff", "#fef08a", "#bae6fd"]
        : ["#222", "#5B1978"]);
    return { bgColor, shapeColors };
}

function getForegroundColorVariations(count = 4): string[] {
    // Try to get the foreground color from CSS variable or computed style
    const styles = getComputedStyle(document.documentElement);
    let base = styles.getPropertyValue("--foreground-color").trim();
    if (!base) {
        // fallback: try body color
        base = getComputedStyle(document.body).color;
    }
    if (!base) base = "#fff"; // fallback

    // Convert to HSL for easy manipulation
    const ctx = document.createElement("canvas").getContext("2d");
    if (ctx) {
        ctx.fillStyle = base;
        base = ctx.fillStyle; // normalize to rgb/hex
    }
    // Simple way to get variations: adjust alpha and lightness
    const variations: string[] = [];
    for (let i = 0; i < count; i++) {
        // Use HSL if possible, otherwise just vary alpha
        let color = base;
        // Try to parse rgb/hex to hsl
        let h = 0, s = 0, l = 100;
        if (base.startsWith("rgb")) {
            const m = base.match(/\d+/g);
            if (m && m.length >= 3) {
                const r = +m[0], g = +m[1], b = +m[2];
                // Convert to HSL
                const max = Math.max(r, g, b), min = Math.min(r, g, b);
                l = (max + min) / 2 / 255 * 100;
                if (max === min) {
                    h = s = 0;
                } else {
                    const d = max - min;
                    s = l > 50 ? d / (510 - max - min) * 100 : d / (max + min) * 100;
                    switch (max) {
                        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                        case g: h = (b - r) / d + 2; break;
                        case b: h = (r - g) / d + 4; break;
                    }
                    h *= 60;
                }
            }
        }
        // Vary lightness and alpha
        const lightness = Math.max(30, Math.min(90, l + (i - count / 2) * 8));
        const alpha = 0.7 - i * 0.1;
        color = `hsl(${h}, ${s}%, ${lightness}%, ${alpha})`;
        variations.push(color);
    }
    return variations;
}

interface ShapeObject {
    angle: number;
    radius: number;
    maxZ: number;
    size: number;
    color: string;
    shape: "circle" | "triangle" | "square";
}

export const TetheredBGAnimation: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const starsRef = useRef<ShapeObject[]>([]);
    const [scrollRatio, setScrollRatio] = useState(0);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0, scrollHeight: 0 });
    const [isResetting, setIsResetting] = useState(false);
    const scrollRatioRef = useRef(scrollRatio);
    scrollRatioRef.current = scrollRatio;

    const pathname = usePathname(); // App Router

    // Generate stars based on area
    useEffect(() => {
        const STAR_COLORS = ["#fff", "#e0e7ff", "#fef08a", "#bae6fd"];
        const ASTRAL_COLOR = "#5B1978"; // dark purple
        const width = window.innerWidth;
        const scrollHeight = document.documentElement.scrollHeight;
        let FOV = width / 1.2;
        // 1 star per 20,000 px^2, min 40, max 200
        const area = width * scrollHeight;
        const STAR_COUNT = Math.max(45, Math.min(250, Math.floor(area / 25000)));
        const ASTRAL_COUNT = Math.max(10, Math.floor(STAR_COUNT * 0.45));
        const stars: ShapeObject[] = [];
        for (let i = 0; i < STAR_COUNT; i++) {
            const angle = randomBetween(-Math.PI, Math.PI);
            const radius = randomBetween(0, width * 0.08 + scrollHeight * 0.08);
            const maxZ = randomBetween(FOV * 0.7, FOV);
            const size = randomBetween(1, 2.5);
            const color = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];
            const SHAPES: Array<"circle" | "triangle" | "square"> = ["circle", "triangle", "square"];
            const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
            stars.push({ angle, radius, maxZ, size, color, shape });
        }
        for (let i = 0; i < ASTRAL_COUNT; i++) {
            const angle = randomBetween(-Math.PI, Math.PI);
            const radius = randomBetween(0, width * 0.08 + scrollHeight * 0.08);
            const maxZ = randomBetween(FOV * 0.7, FOV);
            const size = randomBetween(2.2, 2.8) * 1.05; // diameter ~5px, increased by 5%
            const color = ASTRAL_COLOR;
            const SHAPES: Array<"circle" | "triangle" | "square"> = ["circle", "triangle", "square"];
            const shape: "circle" | "triangle" | "square" = SHAPES[Math.floor(Math.random() * SHAPES.length)];
            stars.push({ angle, radius, maxZ, size, color, shape });
        }
        starsRef.current = stars;
    }, [dimensions.width, dimensions.scrollHeight]);

    // Animate scrollRatio to 0 on route change
    useEffect(() => {
        if (scrollRatioRef.current === 0) return;
        setIsResetting(true);
        let start: number | null = null;
        const duration = 600; // ms
        const initial = scrollRatioRef.current;

        function animate(ts: number) {
            if (!start) start = ts;
            const elapsed = ts - start;
            const progress = Math.min(1, elapsed / duration);
            const newRatio = initial * (1 - progress);
            setScrollRatio(newRatio);
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                setScrollRatio(0);
                setIsResetting(false);
            }
        }
        requestAnimationFrame(animate);
        // eslint-disable-next-line
    }, [pathname]);

    // Track scroll and window size
    useEffect(() => {
        const handleScroll = () => {
            const scrollY = window.scrollY || window.pageYOffset;
            const scrollHeight = document.documentElement.scrollHeight;
            const clientHeight = window.innerHeight;
            const maxScroll = Math.max(1, scrollHeight - clientHeight);
            setScrollRatio(Math.min(1, Math.max(0, scrollY / maxScroll)));
        };
        const handleResize = () => {
            setDimensions({
                width: window.innerWidth,
                height: window.innerHeight,
                scrollHeight: document.documentElement.scrollHeight,
            });
        };
        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("resize", handleResize);
        handleScroll();
        handleResize();
        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleResize);
        };
    }, []);

    // Draw on scroll/resize
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const width = window.innerWidth;
        const scrollHeight = document.documentElement.scrollHeight;
        let FOV = width / 1.2;
        canvas.width = width;
        canvas.height = scrollHeight;

        // Focus point moves from right to left as user scrolls
        const centerX = width * (1 - scrollRatio);
        const centerY = scrollHeight * 0.5;

        ctx.clearRect(0, 0, width, scrollHeight);

        for (let star of starsRef.current) {
            // z is proportional to (1 - scrollRatio): at top, z=maxZ (at focus), at bottom, z=0 (far away)
            const z = star.maxZ * (1 - scrollRatio) + 1; // avoid div by zero
            const px = centerX + (Math.cos(star.angle) * star.radius * FOV) / z;
            const py = centerY + (Math.sin(star.angle) * star.radius * FOV) / z;
            // If offscreen, skip drawing
            if (
                px < -100 || px > width + 100 ||
                py < -100 || py > scrollHeight + 100
            ) {
                continue;
            }
            ctx.save();
            ctx.globalAlpha = 0.7;
            ctx.fillStyle = star.color;
            switch (star.shape) {
                case "circle":
                    ctx.beginPath();
                    ctx.arc(px, py, star.size, 0, 2 * Math.PI);
                    ctx.fill();
                    break;
                case "triangle":
                    ctx.beginPath();
                    ctx.moveTo(px, py - star.size);
                    ctx.lineTo(px - star.size, py + star.size);
                    ctx.lineTo(px + star.size, py + star.size);
                    ctx.closePath();
                    ctx.fill();
                    break;
                case "square":
                    ctx.fillRect(px - star.size, py - star.size, star.size * 2, star.size * 2);
                    break;
            }
            ctx.restore();
        }
    }, [scrollRatio, dimensions]);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: "fixed",
                left: 0,
                top: 0,
                width: "100vw",
                height: "100%",
                pointerEvents: "none",
                zIndex: -20,
            }}
            className="-z-20"
            aria-hidden="true"
        />
    );
}; 