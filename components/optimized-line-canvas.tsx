"use client"

import React, { useEffect, useRef, useState, useMemo } from 'react'

interface OptimizedLineCanvasProps {
    size: number
    triangleWidth: number
    triangleHeight: number
    isActive: boolean
}

export const OptimizedLineCanvas: React.FC<OptimizedLineCanvasProps> = ({
    size,
    triangleWidth,
    triangleHeight,
    isActive
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const animationRef = useRef<number>(0)
    const lastMouseMoveRef = useRef<number>(0)
    const lineProgressRef = useRef<number>(0)
    const [isMoving, setIsMoving] = useState(false)
    const [opacity, setOpacity] = useState(0)
    
    // Pre-calculate triangle vertices and perimeter (memoized for performance)
    const triangleData = useMemo(() => {
        const padding = 4.5
        const centerX = size / 2
        const centerY = size / 2
        
        // Calculate inner triangle vertices with simplified approach
        const vertices = [
            { x: centerX, y: (size - triangleHeight) / 2 + padding },
            { x: centerX - triangleWidth / 2 + padding * 1.5, y: (size + triangleHeight) / 2 - padding },
            { x: centerX + triangleWidth / 2 - padding * 1.5, y: (size + triangleHeight) / 2 - padding },
        ]
        
        // Calculate side lengths
        const side1 = Math.sqrt(Math.pow(vertices[1].x - vertices[0].x, 2) + Math.pow(vertices[1].y - vertices[0].y, 2))
        const side2 = Math.sqrt(Math.pow(vertices[2].x - vertices[1].x, 2) + Math.pow(vertices[2].y - vertices[1].y, 2))
        const side3 = Math.sqrt(Math.pow(vertices[0].x - vertices[2].x, 2) + Math.pow(vertices[0].y - vertices[2].y, 2))
        
        const perimeter = side1 + side2 + side3
        const lineLength = perimeter / 4 // Optimized line length
        
        return { vertices, perimeter, lineLength, sideLengths: [side1, side2, side3] }
    }, [size, triangleWidth, triangleHeight])
    
    // Optimized point calculation along perimeter
    const getPointOnPerimeter = (progress: number) => {
        const { vertices, perimeter, sideLengths } = triangleData
        const totalProgress = (progress % 1) * perimeter
        
        if (totalProgress <= sideLengths[0]) {
            const t = totalProgress / sideLengths[0]
            return {
                x: vertices[0].x + (vertices[1].x - vertices[0].x) * t,
                y: vertices[0].y + (vertices[1].y - vertices[0].y) * t,
                direction: {
                    x: (vertices[1].x - vertices[0].x) / sideLengths[0],
                    y: (vertices[1].y - vertices[0].y) / sideLengths[0]
                }
            }
        } else if (totalProgress <= sideLengths[0] + sideLengths[1]) {
            const t = (totalProgress - sideLengths[0]) / sideLengths[1]
            return {
                x: vertices[1].x + (vertices[2].x - vertices[1].x) * t,
                y: vertices[1].y + (vertices[2].y - vertices[1].y) * t,
                direction: {
                    x: (vertices[2].x - vertices[1].x) / sideLengths[1],
                    y: (vertices[2].y - vertices[1].y) / sideLengths[1]
                }
            }
        } else {
            const t = (totalProgress - sideLengths[0] - sideLengths[1]) / sideLengths[2]
            return {
                x: vertices[2].x + (vertices[0].x - vertices[2].x) * t,
                y: vertices[2].y + (vertices[0].y - vertices[2].y) * t,
                direction: {
                    x: (vertices[0].x - vertices[2].x) / sideLengths[2],
                    y: (vertices[0].y - vertices[2].y) / sideLengths[2]
                }
            }
        }
    }
    
    // Optimized drawing function
    const drawLine = (ctx: CanvasRenderingContext2D) => {
        ctx.clearRect(0, 0, size, size)
        
        const now = Date.now()
        const timeSinceMove = now - lastMouseMoveRef.current
        
        // Smooth opacity transitions
        if (isMoving && timeSinceMove <= 150) {
            setOpacity(prev => Math.min(1, prev + 0.08))
        } else {
            setOpacity(prev => Math.max(0, prev - 0.04))
            if (opacity <= 0.01) {
                setIsMoving(false)
                return
            }
        }
        
        // Get current position and direction
        const point = getPointOnPerimeter(lineProgressRef.current)
        const halfLength = triangleData.lineLength / 2
        
        // Calculate line endpoints
        const startX = point.x - point.direction.x * halfLength
        const startY = point.y - point.direction.y * halfLength
        const endX = point.x + point.direction.x * halfLength
        const endY = point.y + point.direction.y * halfLength
        
        // Draw line with optimized styling
        ctx.strokeStyle = `rgba(255, 255, 255, ${opacity * 0.7})`
        ctx.lineWidth = 1.5
        ctx.lineCap = 'round'
        ctx.shadowColor = `rgba(255, 255, 255, ${opacity * 0.3})`
        ctx.shadowBlur = 2
        
        ctx.beginPath()
        ctx.moveTo(startX, startY)
        ctx.lineTo(endX, endY)
        ctx.stroke()
        
        // Smooth line movement
        lineProgressRef.current += 0.008
    }
    
    // Optimized animation loop
    const animate = () => {
        if (!isActive || opacity <= 0.01) {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current)
                animationRef.current = 0
            }
            return
        }
        
        const canvas = canvasRef.current
        const ctx = canvas?.getContext('2d')
        
        if (canvas && ctx) {
            drawLine(ctx)
        }
        
        animationRef.current = requestAnimationFrame(animate)
    }
    
    // Mouse move handler with throttling
    useEffect(() => {
        let throttleTimeout: NodeJS.Timeout
        
        const handleMouseMove = () => {
            if (throttleTimeout) return
            
            throttleTimeout = setTimeout(() => {
                lastMouseMoveRef.current = Date.now()
                setIsMoving(true)
                
                // Start animation if not running
                if (!animationRef.current && isActive) {
                    animate()
                }
                
                throttleTimeout = null as any
            }, 16) // ~60fps throttling
        }
        
        document.addEventListener('mousemove', handleMouseMove, { passive: true })
        return () => {
            document.removeEventListener('mousemove', handleMouseMove)
            if (throttleTimeout) clearTimeout(throttleTimeout)
        }
    }, [isActive])
    
    // Start/stop animation based on activity
    useEffect(() => {
        if (isActive && isMoving && !animationRef.current) {
            animate()
        }
        
        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current)
                animationRef.current = 0
            }
        }
    }, [isActive, isMoving])
    
    return (
        <canvas
            ref={canvasRef}
            width={size}
            height={size}
            className="absolute inset-0 pointer-events-none"
            style={{
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)'
            }}
        />
    )
}