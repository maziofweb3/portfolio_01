"use client";

import { useEffect, useRef } from 'react';

interface GridBackgroundProps {
    gridSize?: number;
    glowRadius?: number;
}

export default function GridBackground({
    gridSize = 7,
    glowRadius = 3
}: GridBackgroundProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const mousePos = useRef({ x: -1000, y: -1000 });
    const animationFrameId = useRef<number | undefined>(undefined);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size to full window
        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Track mouse movement
        const handleMouseMove = (e: MouseEvent) => {
            mousePos.current = {
                x: e.clientX,
                y: e.clientY
            };
        };
        window.addEventListener('mousemove', handleMouseMove);

        // Draw grid with glow effect
        const draw = () => {
            // Clear canvas with theme-aware background
            const isDark = document.documentElement.classList.contains('dark')
            ctx.fillStyle = isDark ? '#0a0a0f' : '#fafafa'
            ctx.fillRect(0, 0, canvas.width, canvas.height)

            const { x: mouseX, y: mouseY } = mousePos.current;
            const effectRadius = gridSize * glowRadius;

            // Calculate grid dimensions
            const cols = Math.ceil(canvas.width / gridSize);
            const rows = Math.ceil(canvas.height / gridSize);

            // Draw grid vertices (corners of squares)
            for (let row = 0; row <= rows; row++) {
                for (let col = 0; col <= cols; col++) {
                    const x = col * gridSize;
                    const y = row * gridSize;

                    // Calculate distance from mouse
                    const dx = x - mouseX;
                    const dy = y - mouseY;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    // Determine vertex brightness based on distance
                    let alpha = isDark ? 0.15 : 0.25; // Higher alpha in light mode
                    let size = 1; // Base size

                    if (distance < effectRadius) {
                        // Calculate glow intensity (inverse of distance)
                        const intensity = 1 - (distance / effectRadius);
                        alpha = isDark ? 0.15 + (intensity * 0.85) : 0.25 + (intensity * 0.75);
                        size = 1 + (intensity * 2); // Size grows up to 3px

                        // Add purple glow for close vertices (matching primary color)
                        if (intensity > 0.5) {
                            ctx.shadowBlur = 10 * intensity;
                            ctx.shadowColor = '#8B5CF6'; // Purple primary color
                        }
                    }

                    // Draw vertex point with purple color
                    ctx.fillStyle = `rgba(139, 92, 246, ${alpha})`; // Purple primary color
                    ctx.beginPath();
                    ctx.arc(x, y, size, 0, Math.PI * 2);
                    ctx.fill();

                    // Reset shadow
                    ctx.shadowBlur = 0;
                }
            }

            // Draw grid lines (subtle, theme-aware)
            ctx.strokeStyle = isDark ? 'rgba(51, 51, 51, 0.3)' : 'rgba(200, 200, 200, 0.4)';
            ctx.lineWidth = 0.5;

            // Vertical lines
            for (let col = 0; col <= cols; col++) {
                const x = col * gridSize;
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, canvas.height);
                ctx.stroke();
            }

            // Horizontal lines
            for (let row = 0; row <= rows; row++) {
                const y = row * gridSize;
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(canvas.width, y);
                ctx.stroke();
            }

            animationFrameId.current = requestAnimationFrame(draw);
        };

        // Start animation loop
        draw();

        // Cleanup
        return () => {
            window.removeEventListener('resize', resizeCanvas);
            window.removeEventListener('mousemove', handleMouseMove);
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
        };
    }, [gridSize, glowRadius]);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: -1,
                pointerEvents: 'none'
            }}
        />
    );
}
