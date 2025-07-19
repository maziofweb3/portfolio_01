"use client"

import React, { useEffect, useRef } from 'react'
import { useCustomCursor } from '@/hooks/use-custom-cursor'
import { OptimizedLineCanvas } from './optimized-line-canvas'

interface CustomCursorProps {
    size?: number
    hideOnMobile?: boolean
}

export const CustomCursor: React.FC<CustomCursorProps> = ({
    size = 32,
    hideOnMobile = true
}) => {
    const { position, isVisible, isClicking, isHovering, rotation } = useCustomCursor({
        offset: { x: -size / 2, y: -size / 2 }
    })
    const cursorRef = useRef<HTMLDivElement>(null)
    const [isMobile, setIsMobile] = React.useState(false)

    // Check if device is mobile
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window)
        }

        checkMobile()
        window.addEventListener('resize', checkMobile)

        return () => window.removeEventListener('resize', checkMobile)
    }, [])

    // Don't render on mobile if hideOnMobile is true
    if (hideOnMobile && isMobile) {
        return null
    }

    // Isosceles triangle dimensions
    const triangleWidth = size * 0.7
    const triangleHeight = size * 0.8

    return (
        <div
            ref={cursorRef}
            className={`
                fixed top-0 left-0 pointer-events-none z-[9999]
                transition-all duration-150 ease-out
                ${isVisible ? 'opacity-100' : 'opacity-0'}
                ${isClicking ? 'scale-75' : 'scale-100'}
                ${isHovering ? 'scale-110' : 'scale-100'}
            `}
            style={{
                transform: `translate3d(${position.x}px, ${position.y}px, 0) rotate(${rotation}deg)`,
                width: size,
                height: size,
                willChange: 'transform',
                transition: 'transform 0.1s cubic-bezier(0.4, 0, 0.2, 1)', // Smoother rotation transition
            }}
        >
            {/* Isosceles Triangle */}
            <svg
                width={size}
                height={size}
                className="absolute inset-0 transition-colors duration-200 ease-out"
                style={{
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)'
                }}
            >
                <polygon
                    points={`${size / 2},${(size - triangleHeight) / 2} ${size / 2 - triangleWidth / 2},${(size + triangleHeight) / 2} ${size / 2 + triangleWidth / 2},${(size + triangleHeight) / 2}`}
                    fill="none"
                    stroke={isHovering ? '#3b82f6' : isClicking ? '#ef4444' : '#8b5cf6'}
                    strokeWidth="2"
                    style={{
                        filter: `drop-shadow(0 0 ${isHovering ? '6px' : '3px'} ${isHovering ? '#3b82f6' : isClicking ? '#ef4444' : '#8b5cf6'}66)`
                    }}
                />
            </svg>

            {/* Optimized moving line canvas - this rotates with the triangle */}
            <OptimizedLineCanvas
                size={size}
                triangleWidth={triangleWidth}
                triangleHeight={triangleHeight}
                isActive={isVisible}
            />
        </div>
    )
}