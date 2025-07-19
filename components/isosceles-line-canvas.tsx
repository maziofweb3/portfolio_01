"use client"

import React, { useEffect, useRef, useState } from 'react'

interface IsoscelesLineCanvasProps {
    size: number
    triangleWidth: number
    triangleHeight: number
    isActive: boolean
}

export const IsoscelesLineCanvas: React.FC<IsoscelesLineCanvasProps> = ({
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

    const padding = 4.5 // Increased padding to ensure line is well inside

    // Calculate inner triangle vertices with padding
    const getInnerTriangleVertices = () => {
        const centerX = size / 2
        const centerY = size / 2
        
        // Original vertices
        const originalVertices = [
            { x: size / 2, y: (size - triangleHeight) / 2 }, // Top vertex
            { x: size / 2 - triangleWidth / 2, y: (size + triangleHeight) / 2 }, // Bottom left
            { x: size / 2 + triangleWidth / 2, y: (size + triangleHeight) / 2 }, // Bottom right
        ]
        
        // Calculate inward normals and move vertices inward by padding
        const innerVertices = []
        
        for (let i = 0; i < originalVertices.length; i++) {
            const current = originalVertices[i]
            const prev = originalVertices[(i - 1 + originalVertices.length) % originalVertices.length]
            const next = originalVertices[(i + 1) % originalVertices.length]
            
            // Calculate edge vectors
            const edge1 = { x: current.x - prev.x, y: current.y - prev.y }
            const edge2 = { x: next.x - current.x, y: next.y - current.y }
            
            // Calculate normals (perpendicular inward)
            const normal1 = { x: edge1.y, y: -edge1.x }
            const normal2 = { x: -edge2.y, y: edge2.x }
            
            // Normalize
            const len1 = Math.sqrt(normal1.x * normal1.x + normal1.y * normal1.y)
            const len2 = Math.sqrt(normal2.x * normal2.x + normal2.y * normal2.y)
            normal1.x /= len1; normal1.y /= len1
            normal2.x /= len2; normal2.y /= len2
            
            // Average normal
            const avgNormal = { x: (normal1.x + normal2.x) / 2, y: (normal1.y + normal2.y) / 2 }
            const avgLen = Math.sqrt(avgNormal.x * avgNormal.x + avgNormal.y * avgNormal.y)
            avgNormal.x /= avgLen; avgNormal.y /= avgLen
            
            // Move vertex inward
            innerVertices.push({
                x: current.x + avgNormal.x * padding,
                y: current.y + avgNormal.y * padding
            })
        }
        
        return innerVertices
    }

    const innerVertices = getInnerTriangleVertices()

    // Calculate inner triangle perimeter and line length
    const sideLength1 = Math.sqrt(Math.pow(innerVertices[1].x - innerVertices[0].x, 2) + Math.pow(innerVertices[1].y - innerVertices[0].y, 2))
    const sideLength2 = Math.sqrt(Math.pow(innerVertices[2].x - innerVertices[1].x, 2) + Math.pow(innerVertices[2].y - innerVertices[1].y, 2))
    const sideLength3 = Math.sqrt(Math.pow(innerVertices[0].x - innerVertices[2].x, 2) + Math.pow(innerVertices[0].y - innerVertices[2].y, 2))
    const innerPerimeter = sideLength1 + sideLength2 + sideLength3
    const lineLength = innerPerimeter / 3 // Shorter line for better visibility inside

    // Get point along inner triangle perimeter
    const getPointOnInnerPerimeter = (progress: number) => {
        const totalProgress = progress % 1
        const progressDistance = totalProgress * innerPerimeter

        if (progressDistance <= sideLength1) {
            // First side: top to bottom-left
            const t = progressDistance / sideLength1
            return {
                x: innerVertices[0].x + (innerVertices[1].x - innerVertices[0].x) * t,
                y: innerVertices[0].y + (innerVertices[1].y - innerVertices[0].y) * t
            }
        } else if (progressDistance <= sideLength1 + sideLength2) {
            // Second side: bottom-left to bottom-right
            const t = (progressDistance - sideLength1) / sideLength2
            return {
                x: innerVertices[1].x + (innerVertices[2].x - innerVertices[1].x) * t,
                y: innerVertices[1].y + (innerVertices[2].y - innerVertices[1].y) * t
            }
        } else {
            // Third side: bottom-right to top
            const t = (progressDistance - sideLength1 - sideLength2) / sideLength3
            return {
                x: innerVertices[2].x + (innerVertices[0].x - innerVertices[2].x) * t,
                y: innerVertices[2].y + (innerVertices[0].y - innerVertices[2].y) * t
            }
        }
    }

    // Get direction vector at a point on inner perimeter
    const getDirectionAtInnerPoint = (progress: number) => {
        const totalProgress = progress % 1
        const progressDistance = totalProgress * innerPerimeter

        if (progressDistance <= sideLength1) {
            // First side direction
            const dx = innerVertices[1].x - innerVertices[0].x
            const dy = innerVertices[1].y - innerVertices[0].y
            const length = Math.sqrt(dx * dx + dy * dy)
            return { x: dx / length, y: dy / length }
        } else if (progressDistance <= sideLength1 + sideLength2) {
            // Second side direction
            const dx = innerVertices[2].x - innerVertices[1].x
            const dy = innerVertices[2].y - innerVertices[1].y
            const length = Math.sqrt(dx * dx + dy * dy)
            return { x: dx / length, y: dy / length }
        } else {
            // Third side direction
            const dx = innerVertices[0].x - innerVertices[2].x
            const dy = innerVertices[0].y - innerVertices[2].y
            const length = Math.sqrt(dx * dx + dy * dy)
            return { x: dx / length, y: dy / length }
        }
    }

    // Check if point is inside triangle
    const isPointInsideTriangle = (point: {x: number, y: number}) => {
        const { x, y } = point
        const [v0, v1, v2] = innerVertices
        
        const denom = (v1.y - v2.y) * (v0.x - v2.x) + (v2.x - v1.x) * (v0.y - v2.y)
        const a = ((v1.y - v2.y) * (x - v2.x) + (v2.x - v1.x) * (y - v2.y)) / denom
        const b = ((v2.y - v0.y) * (x - v2.x) + (v0.x - v2.x) * (y - v2.y)) / denom
        const c = 1 - a - b
        
        return a >= 0 && b >= 0 && c >= 0
    }

    // Draw the moving line with smooth transitions
    const drawLine = (ctx: CanvasRenderingContext2D) => {
        ctx.clearRect(0, 0, size, size)

        const now = Date.now()
        const timeSinceMove = now - lastMouseMoveRef.current
        
        // Smooth opacity transition
        if (isMoving && timeSinceMove <= 100) {
            setOpacity(prev => Math.min(1, prev + 0.1))
        } else {
            setOpacity(prev => Math.max(0, prev - 0.05))
            if (opacity <= 0) {
                setIsMoving(false)
                return
            }
        }

        // Get current position on inner perimeter
        const centerPoint = getPointOnInnerPerimeter(lineProgressRef.current)
        const direction = getDirectionAtInnerPoint(lineProgressRef.current)
        
        // Calculate line endpoints, ensuring they stay inside the triangle
        const halfLength = lineLength / 2
        let startX = centerPoint.x - direction.x * halfLength
        let startY = centerPoint.y - direction.y * halfLength
        let endX = centerPoint.x + direction.x * halfLength
        let endY = centerPoint.y + direction.y * halfLength
        
        // Ensure line endpoints are inside triangle
        const startPoint = { x: startX, y: startY }
        const endPoint = { x: endX, y: endY }
        
        if (!isPointInsideTriangle(startPoint) || !isPointInsideTriangle(endPoint)) {
            // Reduce line length if endpoints go outside
            const reducedLength = halfLength * 0.7
            startX = centerPoint.x - direction.x * reducedLength
            startY = centerPoint.y - direction.y * reducedLength
            endX = centerPoint.x + direction.x * reducedLength
            endY = centerPoint.y + direction.y * reducedLength
        }

        // Set line style with smooth opacity transition
        ctx.strokeStyle = `rgba(255, 255, 255, ${opacity * 0.8})`
        ctx.lineWidth = 1.5
        ctx.lineCap = 'round'
        ctx.shadowColor = `rgba(255, 255, 255, ${opacity * 0.4})`
        ctx.shadowBlur = 3
        
        ctx.beginPath()
        ctx.moveTo(startX, startY)
        ctx.lineTo(endX, endY)
        ctx.stroke()

        // Update line position with smooth movement
        lineProgressRef.current += 0.012
    }

    // Animation loop
    const animate = () => {
        const canvas = canvasRef.current
        if (!canvas || !isActive) return

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        drawLine(ctx)
        animationRef.current = requestAnimationFrame(animate)
    }

    // Mouse move handler
    useEffect(() => {
        const handleMouseMove = () => {
            lastMouseMoveRef.current = Date.now()
            setIsMoving(true)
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
    }, [isActive, opacity])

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