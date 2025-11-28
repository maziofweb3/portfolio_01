"use client"

import React, { useEffect, useState } from 'react'

interface OptimizedLineCanvasProps {
    size?: number
    triangleWidth: number
    triangleHeight: number
    isActive?: boolean
}

export const OptimizedLineCanvas: React.FC<OptimizedLineCanvasProps> = ({
    size = 32,
    triangleWidth,
    triangleHeight,
    isActive = true
}) => {
    const [currentEdge, setCurrentEdge] = useState(0)
    const [animationKey, setAnimationKey] = useState(0)

    // Triangle vertices (same calculation as before)
    const centerX = size / 2
    const centerY = size / 2
    const top = { x: centerX, y: (size - triangleHeight) / 2 }
    const bottomLeft = { x: centerX - triangleWidth / 2, y: (size + triangleHeight) / 2 }
    const bottomRight = { x: centerX + triangleWidth / 2, y: (size + triangleHeight) / 2 }

    // Define the three edges of the triangle
    const edges = [
        { from: top, to: bottomLeft },           // Left edge
        { from: bottomLeft, to: bottomRight },   // Bottom edge
        { from: bottomRight, to: top }          // Right edge
    ]

    useEffect(() => {
        if (!isActive) return

        // Cycle through edges every 800ms
        const interval = setInterval(() => {
            setCurrentEdge((prev) => (prev + 1) % edges.length)
            setAnimationKey((prev) => prev + 1) // Force animation restart
        }, 800)

        return () => clearInterval(interval)
    }, [isActive, edges.length])

    if (!isActive) return null

    const edge = edges[currentEdge]
    const pathLength = Math.sqrt(
        Math.pow(edge.to.x - edge.from.x, 2) +
        Math.pow(edge.to.y - edge.from.y, 2)
    )

    return (
        <>
            <svg
                width={size}
                height={size}
                className="absolute inset-0"
                style={{
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    pointerEvents: 'none'
                }}
            >
                {/* Animated line that draws along current edge */}
                <line
                    key={animationKey} // Force re-render to restart animation
                    x1={edge.from.x}
                    y1={edge.from.y}
                    x2={edge.to.x}
                    y2={edge.to.y}
                    stroke="#8b5cf6"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    style={{
                        filter: 'drop-shadow(0 0 4px #8b5cf666)',
                        strokeDasharray: pathLength,
                        strokeDashoffset: pathLength,
                        animation: 'drawLine 800ms ease-out forwards'
                    }}
                />
            </svg>

            <style jsx global>{`
                @keyframes drawLine {
                    to {
                        stroke-dashoffset: 0;
                    }
                }
            `}</style>
        </>
    )
}
