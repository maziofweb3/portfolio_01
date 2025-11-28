"use client"

import { useMemo, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import Matter from "matter-js"

const technologies = [
  { name: "NextJS", icon: "🌐" },
  { name: "Solidity", icon: "💎" },
  { name: "Hardhat", icon: "🧢" },
  { name: "Ether.JS", icon: "💰" },
  { name: "Express.js", icon: "🚄" },
  { name: "MongoDB", icon: "🌿" },
  { name: "Heroku", icon: "☁️" },
  { name: "Cairo", icon: "🔺" },
  { name: "React", icon: "⚛️" },
]

export default function TechStack() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const elementRefs = useRef<(HTMLDivElement | null)[]>([])
  const engineRef = useRef<Matter.Engine | null>(null)
  const bodiesRef = useRef<Matter.Body[]>([])
  const mousePositionRef = useRef({ x: -1000, y: -1000 })
  const animationFrameRef = useRef<number | undefined>(undefined)

  // Grid Jitter approach: divide screen into zones to prevent clustering
  const positionedTechs = useMemo(() => {
    const cols = 3
    const rows = 3
    const positions: { top: number; left: number }[] = []

    // Create zones and assign one tech per zone
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const zoneTop = (row / rows) * 100
        const zoneLeft = (col / cols) * 100
        const zoneHeight = 100 / rows
        const zoneWidth = 100 / cols

        // Random position within this zone (with padding to avoid edges)
        const top = zoneTop + Math.random() * (zoneHeight - 15) + 5
        const left = zoneLeft + Math.random() * (zoneWidth - 15) + 5

        positions.push({ top, left })
      }
    }

    // Shuffle positions and assign to technologies
    const shuffled = positions.sort(() => Math.random() - 0.5)

    return technologies.map((tech, index) => ({
      ...tech,
      position: shuffled[index]
    }))
  }, [])

  useEffect(() => {
    if (!containerRef.current) return

    const containerRect = containerRef.current.getBoundingClientRect()

    // Create physics engine
    const engine = Matter.Engine.create()
    engine.gravity.y = 0 // No gravity
    engine.gravity.x = 0
    engineRef.current = engine

    // Create physics bodies for each tech element with springs
    const bodies = positionedTechs.map((tech, index) => {
      const el = elementRefs.current[index]
      if (!el) return null

      // Calculate pixel position from percentage
      const x = (tech.position.left / 100) * containerRect.width
      const y = (tech.position.top / 100) * containerRect.height

      // Create circular body (billiard ball)
      const body = Matter.Bodies.circle(x, y, 50, {
        friction: 0.3,
        frictionAir: 0.08,
        restitution: 0.6,
        density: 0.001
      })

      // Create spring constraint (rubber band to original position)
      const constraint = Matter.Constraint.create({
        pointA: { x, y },
        bodyB: body,
        stiffness: 0.05, // Rubber band stiffness
        damping: 0.1,
        length: 0
      })

      Matter.World.add(engine.world, [body, constraint])
      return body
    }).filter(Boolean) as Matter.Body[]

    bodiesRef.current = bodies

    // Mouse tracking
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return

      const rect = containerRef.current.getBoundingClientRect()
      mousePositionRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      }
    }

    window.addEventListener('mousemove', handleMouseMove)

    // Animation loop - sync DOM to physics
    const updateLoop = () => {
      Matter.Engine.update(engine, 1000 / 60)

      // Apply manual mouse repulsion to each body
      const mousePos = mousePositionRef.current
      const repulsionRadius = 350 // Increased from 200 for wider effect
      const repulsionStrength = 0.002 // Increased from 0.0008 for stronger force

      bodiesRef.current.forEach((body) => {
        const dx = body.position.x - mousePos.x
        const dy = body.position.y - mousePos.y
        const distance = Math.sqrt(dx * dx + dy * dy)

        if (distance < repulsionRadius && distance > 0) {
          const forceMagnitude = repulsionStrength * (repulsionRadius - distance) / distance
          const force = {
            x: dx * forceMagnitude,
            y: dy * forceMagnitude
          }
          Matter.Body.applyForce(body, body.position, force)
        }
      })

      // Sync DOM elements to physics bodies
      bodiesRef.current.forEach((body, index) => {
        const el = elementRefs.current[index]
        if (!el) return

        // Update DOM element position to match physics body
        el.style.transform = `translate(-50%, -50%) translate(${body.position.x}px, ${body.position.y}px)`
      })

      animationFrameRef.current = requestAnimationFrame(updateLoop)
    }

    updateLoop()

    // Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      if (engineRef.current) {
        Matter.Engine.clear(engineRef.current)
      }
    }
  }, [positionedTechs])

  return (
    <div className="space-y-8 h-full">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-mono font-bold uppercase glow-primary">
          [Tech Stack]
        </h2>
        <p className="text-muted-foreground font-mono text-sm">
          &gt; Interactive physics playground
        </p>
      </div>

      {/* The Physics Container */}
      <div
        ref={containerRef}
        className="relative w-full h-[70vh] max-w-6xl mx-auto"
      >
        {positionedTechs.map((tech, index) => (
          <motion.div
            key={tech.name}
            ref={(el) => { elementRefs.current[index] = el }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.6,
              delay: index * 0.1,
              type: "spring",
              stiffness: 80
            }}
            className="absolute group will-change-transform"
            style={{
              top: 0,
              left: 0,
              transition: 'none' // Remove CSS transitions - physics handles movement
            }}
          >
            <div className="relative flex flex-col items-center justify-center p-6 rounded-sm border-2 border-border bg-card/95 hover:border-primary hover:shadow-[0_0_15px_hsl(var(--primary)/0.3)] min-w-[120px] min-h-[120px] backdrop-blur-sm cursor-grab active:cursor-grabbing select-none">
              {/* Corner notches - top-left */}
              <div className="absolute -top-[2px] -left-[2px] w-3 h-3 border-t-2 border-l-2 border-primary"></div>
              {/* Corner notches - top-right */}
              <div className="absolute -top-[2px] -right-[2px] w-3 h-3 border-t-2 border-r-2 border-primary"></div>
              {/* Corner notches - bottom-left */}
              <div className="absolute -bottom-[2px] -left-[2px] w-3 h-3 border-b-2 border-l-2 border-primary"></div>
              {/* Corner notches - bottom-right */}
              <div className="absolute -bottom-[2px] -right-[2px] w-3 h-3 border-b-2 border-r-2 border-primary"></div>

              <div className="text-4xl mb-2 group-hover:scale-125 transition-transform duration-300 pointer-events-none">
                {tech.icon}
              </div>
              <span className="text-xs font-mono uppercase tracking-wider text-center pointer-events-none">
                {tech.name}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
