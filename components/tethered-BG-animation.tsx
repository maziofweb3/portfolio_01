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
    initialRadius: number; // Store original radius for convergence effect
}

// Enhanced focal points for most important elements
interface FocalPoint {
    id: string;
    x: number; // absolute pixel position
    y: number; // absolute pixel position
    priority: 'critical' | 'high' | 'medium' | 'low';
    intensity: number; // 0-1, affects animation strength
    scrollPosition: number; // 0-1, where this element appears in scroll
    index: number; // element index for alternating positions
}

function getPriorityWeight(priority: string): number {
    switch (priority) {
        case 'critical': return 1.0;
        case 'high': return 0.8;
        case 'medium': return 0.6;
        case 'low': return 0.4;
        default: return 0.5;
    }
}

function getElementFocalPoints(): FocalPoint[] {
    const points: FocalPoint[] = [];
    
    // Only track sections on the landing page
    if (window.location.pathname === '/') {
        const scrollHeight = document.documentElement.scrollHeight;
        const clientHeight = window.innerHeight;
        const maxScroll = Math.max(1, scrollHeight - clientHeight);
        
        // Get all elements with focal priority
        const priorityElements = document.querySelectorAll('[data-focal-priority]');
        
        priorityElements.forEach((element, index) => {
            const rect = element.getBoundingClientRect();
            const scrollY = window.scrollY;
            
            // Alternate between top-left and top-right for successive elements
            const useTopRight = index % 2 === 1;
            const focalX = useTopRight ? rect.right : rect.left;
            const focalY = scrollY + rect.top;
            
            // Calculate scroll position where this element appears
            const elementScrollPosition = Math.max(0, Math.min(1, (scrollY + rect.top - clientHeight * 0.5) / maxScroll));
            
            const priority = element.getAttribute('data-focal-priority') as 'critical' | 'high' | 'medium' | 'low';
            const intensity = getPriorityWeight(priority);
            
            points.push({
                id: element.id || `element-${points.length}`,
                x: focalX,
                y: focalY,
                priority,
                intensity,
                scrollPosition: elementScrollPosition,
                index
            });
        });
        
        // Sort by scroll position
        points.sort((a, b) => a.scrollPosition - b.scrollPosition);
    }
    
    return points;
}

function getCurrentFocalPoint(scrollRatio: number, focalPoints: FocalPoint[], screenWidth: number, screenHeight: number): { x: number; y: number; intensity: number } {
    // Always start from top-left corner (0, 0)
    const startPoint = { x: 0, y: 0, intensity: 1.0 };
    
    if (focalPoints.length === 0) {
        return startPoint;
    }
    
    // Create a virtual first segment from (0,0) to first element
    const firstElement = focalPoints[0];
    if (!firstElement || typeof firstElement.x !== 'number' || typeof firstElement.y !== 'number') {
        return startPoint;
    }

    // Calculate segment sizing safely
    const totalSegments = focalPoints.length + 1;
    const segmentSize = totalSegments > 0 ? 1 / totalSegments : 1; // avoid divide-by-zero

    // Determine which segment we're in (clamped)
    let segmentIndex = Math.floor(scrollRatio / segmentSize);
    if (!Number.isFinite(segmentIndex)) segmentIndex = 0;
    segmentIndex = Math.max(0, Math.min(segmentIndex, focalPoints.length));

    const segmentProgressRaw = (scrollRatio % segmentSize) / segmentSize;
    const segmentProgress = Math.max(0, Math.min(segmentProgressRaw, 1));
    
    let fromPoint, toPoint;
    
    if (segmentIndex === 0) {
        // First segment: from (0,0) to first element
        fromPoint = startPoint;
        toPoint = firstElement;
    } else if (segmentIndex < focalPoints.length) {
        // Subsequent segments: between elements
        fromPoint = focalPoints[segmentIndex - 1];
        toPoint = focalPoints[segmentIndex];
    } else {
        // Last segment or beyond: stay at last element
        const last = focalPoints[focalPoints.length - 1];
        if (!last || typeof last.x !== 'number' || typeof last.y !== 'number' || typeof last.intensity !== 'number') {
            return startPoint;
        }
        return {
            x: last.x,
            y: last.y,
            intensity: last.intensity
        };
    }

    // Guard against undefined points
    if (!fromPoint || !toPoint || typeof toPoint.x !== 'number' || typeof toPoint.y !== 'number') {
        return startPoint;
    }
    
    // Smooth easing function for consistent speed
    const easeInOutCubic = (t: number): number => {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };
    
    const easedProgress = easeInOutCubic(segmentProgress);
    
    return {
        x: fromPoint.x + (toPoint.x - fromPoint.x) * easedProgress,
        y: fromPoint.y + (toPoint.y - fromPoint.y) * easedProgress,
        intensity: fromPoint.intensity + (toPoint.intensity - fromPoint.intensity) * easedProgress
    };
}

export const TetheredBGAnimation: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const starsRef = useRef<ShapeObject[]>([]);
    const [scrollRatio, setScrollRatio] = useState(0);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0, scrollHeight: 0 });
    const [isResetting, setIsResetting] = useState(false);
    const [convergenceProgress, setConvergenceProgress] = useState(0);
    const [hasInitialized, setHasInitialized] = useState(false);
    const [focalPoints, setFocalPoints] = useState<FocalPoint[]>([]);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const scrollRatioRef = useRef(scrollRatio);
    const lastScrollY = useRef(0);
    const transitionStartTime = useRef(0);
    const targetScrollRatio = useRef(0);
    
    scrollRatioRef.current = scrollRatio;

    const pathname = usePathname();

    // Update focal points when dimensions change or on landing page
    useEffect(() => {
        if (pathname === '/') {
            const updateFocalPoints = () => {
                const points = getElementFocalPoints();
                setFocalPoints(points);
            };
            
            // Update immediately and on resize
            updateFocalPoints();
            window.addEventListener('resize', updateFocalPoints);
            
            // Also update after a short delay to ensure DOM is ready
            const timeout = setTimeout(updateFocalPoints, 100);
            
            return () => {
                window.removeEventListener('resize', updateFocalPoints);
                clearTimeout(timeout);
            };
        } else {
            setFocalPoints([]);
        }
    }, [pathname, dimensions]);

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
            stars.push({ angle, radius, maxZ, size, color, shape, initialRadius: radius });
        }
        for (let i = 0; i < ASTRAL_COUNT; i++) {
            const angle = randomBetween(-Math.PI, Math.PI);
            const radius = randomBetween(0, width * 0.08 + scrollHeight * 0.08);
            const maxZ = randomBetween(FOV * 0.7, FOV);
            const size = randomBetween(2.2, 2.8) * 1.05; // diameter ~5px, increased by 5%
            const color = ASTRAL_COLOR;
            const SHAPES: Array<"circle" | "triangle" | "square"> = ["circle", "triangle", "square"];
            const shape: "circle" | "triangle" | "square" = SHAPES[Math.floor(Math.random() * SHAPES.length)];
            stars.push({ angle, radius, maxZ, size, color, shape, initialRadius: radius });
        }
        starsRef.current = stars;
    }, [dimensions.width, dimensions.scrollHeight]);

    // Initial convergence animation on first load
    useEffect(() => {
        if (!hasInitialized && starsRef.current.length > 0) {
            setHasInitialized(true);
            let start: number | null = null;
            const duration = 2000; // 2 seconds for convergence effect

            function animateConvergence(ts: number) {
                if (!start) start = ts;
                const elapsed = ts - start;
                const progress = Math.min(1, elapsed / duration);

                // Ease-out function for smooth animation
                const easeOut = 1 - Math.pow(1 - progress, 3);
                setConvergenceProgress(easeOut);

                if (progress < 1) {
                    requestAnimationFrame(animateConvergence);
                }
            }
            requestAnimationFrame(animateConvergence);
        }
    }, [hasInitialized, starsRef.current.length]);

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

    // Enhanced scroll handling with transition control
    useEffect(() => {
        const handleScroll = () => {
            if (isTransitioning) return; // Block scroll during transitions
            
            const scrollY = window.scrollY || window.pageYOffset;
            const scrollHeight = document.documentElement.scrollHeight;
            const clientHeight = window.innerHeight;
            const maxScroll = Math.max(1, scrollHeight - clientHeight);
            const newScrollRatio = Math.min(1, scrollY / maxScroll);
            
            // Check if we need to transition to next focal point
            const segmentSize = 1 / (focalPoints.length + 1);
            const currentSegment = Math.floor(scrollRatioRef.current / segmentSize);
            const newSegment = Math.floor(newScrollRatio / segmentSize);
            
            if (newSegment !== currentSegment && focalPoints.length > 0) {
                // Start controlled transition
                setIsTransitioning(true);
                transitionStartTime.current = performance.now();
                targetScrollRatio.current = newScrollRatio;
                
                // Animate focal point transition at constant speed
                const transitionDuration = 800; // ms for consistent speed
                const startRatio = scrollRatioRef.current;
                
                function animateTransition(timestamp: number) {
                    const elapsed = timestamp - transitionStartTime.current;
                    const progress = Math.min(1, elapsed / transitionDuration);
                    
                    const currentRatio = startRatio + (targetScrollRatio.current - startRatio) * progress;
                    setScrollRatio(currentRatio);
                    
                    if (progress < 1) {
                        requestAnimationFrame(animateTransition);
                    } else {
                        setScrollRatio(targetScrollRatio.current);
                        setIsTransitioning(false);
                        lastScrollY.current = scrollY;
                    }
                }
                
                requestAnimationFrame(animateTransition);
            } else {
                // Normal scroll update
                setScrollRatio(newScrollRatio);
                lastScrollY.current = scrollY;
            }
            
            setDimensions(prev => ({
                ...prev,
                scrollHeight
            }));
        };
    
        const handleResize = () => {
            setDimensions({
                width: window.innerWidth,
                height: window.innerHeight,
                scrollHeight: document.documentElement.scrollHeight
            });
        };
    
        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', handleResize);
        handleResize();
        handleScroll();
    
        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleResize);
        };
    }, [focalPoints.length, isTransitioning]);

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

        // Get current focal point (starts at top-left, moves to element top-left coordinates)
        const currentFocus = getCurrentFocalPoint(scrollRatio, focalPoints, width, window.innerHeight);
        const centerX = currentFocus.x;
        const centerY = currentFocus.y;
        const focusIntensity = currentFocus.intensity;

        ctx.clearRect(0, 0, width, scrollHeight);

        for (let star of starsRef.current) {
            // Apply convergence effect with focus intensity
            const currentRadius = star.initialRadius * convergenceProgress * focusIntensity;

            // Enhanced z calculation with focus intensity
            const baseZ = star.maxZ * (1 - scrollRatio) + 1;
            const z = baseZ * (0.5 + focusIntensity * 0.5); // More dramatic depth with higher intensity
            
            const px = centerX + (Math.cos(star.angle) * currentRadius * FOV) / z;
            const py = centerY + (Math.sin(star.angle) * currentRadius * FOV) / z;

            // If offscreen, skip drawing
            if (
                px < -100 || px > width + 100 ||
                py < -100 || py > scrollHeight + 100
            ) {
                continue;
            }

            ctx.save();
            // Enhanced glow effect based on focus intensity
            const glowIntensity = (1 - convergenceProgress * 0.3) * focusIntensity;
            ctx.globalAlpha = 0.7 * glowIntensity;

            // Enhanced glow for astral bodies with focus intensity
            if (star.color === "#5B1978" && convergenceProgress < 0.8) {
                ctx.shadowColor = star.color;
                ctx.shadowBlur = 15 * (1 - convergenceProgress) * focusIntensity;
            }

            ctx.fillStyle = star.color;
            
            // Scale size based on focus intensity
            const scaledSize = star.size * (0.8 + focusIntensity * 0.4);
            
            switch (star.shape) {
                case "circle":
                    ctx.beginPath();
                    ctx.arc(px, py, scaledSize, 0, 2 * Math.PI);
                    ctx.fill();
                    break;
                case "triangle":
                    ctx.beginPath();
                    ctx.moveTo(px, py - scaledSize);
                    ctx.lineTo(px - scaledSize, py + scaledSize);
                    ctx.lineTo(px + scaledSize, py + scaledSize);
                    ctx.closePath();
                    ctx.fill();
                    break;
                case "square":
                    ctx.fillRect(px - scaledSize, py - scaledSize, scaledSize * 2, scaledSize * 2);
                    break;
            }
            ctx.restore();
        }
    }, [scrollRatio, dimensions, convergenceProgress, focalPoints]);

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