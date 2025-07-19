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
    const { position, isVisible, isClicking, isHovering, rotation, explosionParticles } = useCustomCursor({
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
        <>
            {/* Main Cursor */}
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
                    transform: `translate3d(${position.x}px, ${position.y}px, 0) ${isHovering ? '' : `rotate(${rotation}deg)`}`,
                    width: size,
                    height: size,
                    willChange: 'transform',
                    transition: 'transform 0.1s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
            >
                {isHovering ? (
                    // Skeleton Palm for ALL interactive elements
                    <div className="absolute inset-0 flex items-center justify-center">
                        <svg
                            width={size * 1.4}
                            height={size * 1.4}
                            viewBox="0 0 24 24"
                            fill="none"
                            className="transition-all duration-200 ease-out"
                            style={{
                                filter: 'drop-shadow(0 0 8px #3b82f666)'
                            }}
                        >
                            {/* Palm base */}
                            <path
                                d="M8 14c0-2 1.5-3 3-3s3 1 3 3v4c0 1-1 2-2 2h-2c-1 0-2-1-2-2v-4z"
                                stroke="#3b82f6"
                                strokeWidth="1.8"
                                fill="rgba(59, 130, 246, 0.1)"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            {/* Thumb */}
                            <path
                                d="M8 14c-1-1-2-1-3 0s-1 2 0 3l2 2"
                                stroke="#3b82f6"
                                strokeWidth="1.8"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            {/* Index finger */}
                            <path
                                d="M9 14v-4c0-1 1-2 2-2s2 1 2 2v4"
                                stroke="#3b82f6"
                                strokeWidth="1.8"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            {/* Middle finger */}
                            <path
                                d="M11 14v-5c0-1 1-2 2-2s2 1 2 2v5"
                                stroke="#3b82f6"
                                strokeWidth="1.8"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            {/* Ring finger */}
                            <path
                                d="M13 14v-4c0-1 1-2 2-2s2 1 2 2v4"
                                stroke="#3b82f6"
                                strokeWidth="1.8"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            {/* Pinky */}
                            <path
                                d="M15 14v-3c0-1 1-1.5 1.5-1.5s1.5 0.5 1.5 1.5v3"
                                stroke="#3b82f6"
                                strokeWidth="1.8"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </div>
                ) : (
                    // Original Triangle with line animation for non-interactive areas
                    <>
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
                                stroke={isClicking ? '#ef4444' : '#8b5cf6'}
                                strokeWidth="2"
                                style={{
                                    filter: `drop-shadow(0 0 ${isClicking ? '6px' : '3px'} ${isClicking ? '#ef4444' : '#8b5cf6'}66)`
                                }}
                            />
                        </svg>

                        {/* Optimized moving line canvas */}
                        <OptimizedLineCanvas
                            size={size}
                            triangleWidth={triangleWidth}
                            triangleHeight={triangleHeight}
                            isActive={isVisible}
                        />
                    </>
                )}
            </div>

            {/* Explosion Particles */}
            {explosionParticles.map(particle => {
                const opacity = Math.max(0, particle.life / particle.maxLife);
                const scale = 0.5 + (particle.life / particle.maxLife) * 0.8; // Better scaling
                
                return (
                    <div
                        key={particle.id}
                        className="fixed pointer-events-none z-[9998]"
                        style={{
                            left: particle.x - 3, // Centered better
                            top: particle.y - 3,
                            transform: `scale(${scale})`,
                            opacity: opacity,
                            transition: 'none'
                        }}
                    >
                        <div
                            className="w-2 h-2 rounded-full" // Slightly larger
                            style={{
                                background: `radial-gradient(circle, ${isHovering ? '#3b82f6' : '#8b5cf6'} 0%, ${isHovering ? '#3b82f688' : '#8b5cf688'} 50%, transparent 100%)`,
                                boxShadow: `0 0 8px ${isHovering ? '#3b82f6' : '#8b5cf6'}aa`
                            }}
                        />
                    </div>
                );
            })}
        </>
    )
}