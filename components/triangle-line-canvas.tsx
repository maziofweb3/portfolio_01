"use client"

import React, { useEffect, useRef, useState } from 'react'

interface TriangleLineCanvasProps {
    size: number
    triangleSize: number
    isActive: boolean
}

export const TriangleLineCanvas: React.FC<TriangleLineCanvasProps> = ({
    size,
    triangleSize,
    isActive
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const animationRef = useRef<number>(0)
    const progressRef = useRef<number>(0)
    const lastMouseMoveRef = useRef<number>(0)
    const [isMoving, setIsMoving] = useState(false)

    // Triangle vertices (equilateral)
    const height = (triangleSize * Math.sqrt(3)) / 2
    const vertices = [
        { x: size / 2, y: (size - height) / 2 }, // Top vertex
        { x: size / 2 - triangleSize / 2, y: (size + height) / 2 }, // Bottom left
        { x: size / 2 + triangleSize / 2, y: (size + height) / 2 }, // Bottom right
    ]

    // Calculate point on triangle perimeter
    const getPointOnPerimeter = (progress: number) => {
        const totalProgress = progress % 1
        const segmentProgress = totalProgress * 3
        const segment = Math.floor(segmentProgress)
        const t = segmentProgress - segment

        const startVertex = vertices[segment]
        const endVertex = vertices[(segment + 1) % 3]

        return {
            x: startVertex.x + (endVertex.x - startVertex.x) * t,
            y: startVertex.y + (endVertex.y - startVertex.y) * t
        }
    }

    // Draw the moving line
    const drawLine = (ctx: CanvasRenderingContext2D) => {
        ctx.clearRect(0, 0, size, size)

        if (!isMoving) return

        const point = getPointOnPerimeter(progressRef.current)
        const lineLength = 8
        const angle = progressRef.current * Math.PI * 6 // Angle based on progress

        // Calculate line endpoints
        const startX = point.x - Math.cos(angle) * lineLength / 2
        const startY = point.y - Math.sin(angle) * lineLength / 2
        const endX = point.x + Math.cos(angle) * lineLength / 2
        const endY = point.y + Math.sin(angle) * lineLength / 2

        // Draw the line
        ctx.strokeStyle = '#3b82f6'
        ctx.lineWidth = 2
        ctx.lineCap = 'round'
        ctx.shadowColor = '#3b82f6'
        ctx.shadowBlur = 4
        
        ctx.beginPath()
        ctx.moveTo(startX, startY)
        ctx.lineTo(endX, endY)
        ctx.stroke()

        // Add a glowing dot at the center
        ctx.fillStyle = '#3b82f6'
        ctx.shadowBlur = 6
        ctx.beginPath()
        ctx.arc(point.x, point.y, 1.5, 0, Math.PI * 2)
        ctx.fill()
    }

    // Animation loop
    const animate = () => {
        const canvas = canvasRef.current
        if (!canvas || !isActive) return

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        // Check if mouse has moved recently
        const now = Date.now()
        const timeSinceLastMove = now - lastMouseMoveRef.current
        
        if (timeSinceLastMove < 2000) { // Show line for 2 seconds after mouse movement
            setIsMoving(true)
            progressRef.current += 0.008 // Speed of line movement
            if (progressRef.current > 1) progressRef.current = 0
        } else {
            setIsMoving(false)
        }

        drawLine(ctx)
        animationRef.current = requestAnimationFrame(animate)
    }

    // Mouse move handler
    useEffect(() => {
        const handleMouseMove = () => {
            lastMouseMoveRef.current = Date.now()
        }

        document.addEventListener('mousemove', handleMouseMove)
        return () => document.removeEventListener('mousemove', handleMouseMove)
    }, [])

    // Start animation
    useEffect(() => {
        if (isActive) {
            animate()
        }

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current)
            }
        }
    }, [isActive])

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