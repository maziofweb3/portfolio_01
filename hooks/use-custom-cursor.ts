"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface CursorPosition {
  x: number;
  y: number;
}

interface UseCustomCursorOptions {
  hideDefaultCursor?: boolean;
  offset?: { x: number; y: number };
}

interface ExplosionParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export const useCustomCursor = (options: UseCustomCursorOptions = {}) => {
  const { hideDefaultCursor = true, offset = { x: 0, y: 0 } } = options;
  const [position, setPosition] = useState<CursorPosition>({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [rotation, setRotation] = useState(-30);
  const [explosionParticles, setExplosionParticles] = useState<ExplosionParticle[]>([]);
  
  const lastPositionRef = useRef<CursorPosition>({ x: 0, y: 0 });
  const velocityRef = useRef({ x: 0, y: 0 });
  const rotationTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const returnTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const lastUpdateTimeRef = useRef<number>(Date.now());
  const isMovingRef = useRef(false);
  const particleIdRef = useRef(0);

  // Create explosion particles
  const createExplosion = useCallback((x: number, y: number) => {
    const particles: ExplosionParticle[] = [];
    const particleCount = 12; // Increased for better effect
    
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const speed = 3 + Math.random() * 4; // Increased speed
      const life = 40 + Math.random() * 20; // Longer life
      
      particles.push({
        id: particleIdRef.current++,
        x: position.x + offset.x + 16, // Use cursor position instead of click position
        y: position.y + offset.y + 16,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life
      });
    }
    
    setExplosionParticles(prev => [...prev, ...particles]);
  }, [position, offset]);

  // Update particles animation - Fixed to run continuously
  useEffect(() => {
    if (explosionParticles.length === 0) return;
    
    let animationId: number;
    
    const animateParticles = () => {
      setExplosionParticles(prev => {
        const updated = prev.map(particle => ({
          ...particle,
          x: particle.x + particle.vx,
          y: particle.y + particle.vy,
          vx: particle.vx * 0.96, // Slightly more friction
          vy: particle.vy * 0.96,
          life: particle.life - 1
        })).filter(particle => particle.life > 0);
        
        // Continue animation if particles exist
        if (updated.length > 0) {
          animationId = requestAnimationFrame(animateParticles);
        }
        
        return updated;
      });
    };
    
    animationId = requestAnimationFrame(animateParticles);
    
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [explosionParticles.length > 0]); // Trigger when particles are added

  // Smooth rotation update for better direction pointing
  const updateRotation = useCallback((deltaX: number, deltaY: number) => {
    const speed = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    // Clear return timeout when moving
    if (returnTimeoutRef.current) {
      clearTimeout(returnTimeoutRef.current);
      returnTimeoutRef.current = undefined;
    }
    
    // Only update rotation if moving fast enough
    if (speed > 1.5) {
      isMovingRef.current = true;
      const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
      // Correct the angle so triangle points in movement direction
      const targetRotation = angle + 90; // Add 90 to make triangle point forward
      
      // Smooth rotation transition with better interpolation
      setRotation(prev => {
        let diff = targetRotation - prev;
        // Handle angle wrapping for smooth transitions
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        
        // Smooth interpolation with higher responsiveness
        return prev + diff * 0.25;
      });
    }
  }, []);

  // Return to original position when mouse stops
  const returnToOriginal = useCallback(() => {
    isMovingRef.current = false;
    
    const smoothReturn = () => {
      setRotation(prev => {
        const diff = -30 - prev;
        // Handle angle wrapping
        let adjustedDiff = diff;
        if (adjustedDiff > 180) adjustedDiff -= 360;
        if (adjustedDiff < -180) adjustedDiff += 360;
        
        // Smooth return to -30 degrees
        const newRotation = prev + adjustedDiff * 0.1;
        
        // Continue animation if not close enough
        if (Math.abs(adjustedDiff) > 0.5) {
          requestAnimationFrame(smoothReturn);
        }
        
        return newRotation;
      });
    };
    
    smoothReturn();
  }, []);

  useEffect(() => {
    const updateCursor = (e: MouseEvent) => {
      const now = Date.now();
      const deltaTime = now - lastUpdateTimeRef.current;
      
      const newPosition = {
        x: e.clientX + offset.x,
        y: e.clientY + offset.y,
      };
      
      // Calculate movement delta
      const deltaX = newPosition.x - lastPositionRef.current.x;
      const deltaY = newPosition.y - lastPositionRef.current.y;
      
      // Update velocity with smoothing
      if (deltaTime > 0) {
        velocityRef.current = {
          x: deltaX * 0.4 + velocityRef.current.x * 0.6,
          y: deltaY * 0.4 + velocityRef.current.y * 0.6
        };
      }
      
      setPosition(newPosition);
      lastPositionRef.current = newPosition;
      lastUpdateTimeRef.current = now;
      
      // Clear existing timeouts
      if (rotationTimeoutRef.current) {
        clearTimeout(rotationTimeoutRef.current);
      }
      if (returnTimeoutRef.current) {
        clearTimeout(returnTimeoutRef.current);
      }
      
      // Update rotation based on movement
      updateRotation(deltaX, deltaY);
      
      // Set timeout to return to original position when mouse stops
      returnTimeoutRef.current = setTimeout(() => {
        returnToOriginal();
      }, 150); // Return after 150ms of no movement
    };

    const handleMouseEnter = () => setIsVisible(true);
    const handleMouseLeave = () => setIsVisible(false);
    
    const handleMouseDown = (e: MouseEvent) => {
      setIsClicking(true);
      // Create explosion at cursor position
      createExplosion(e.clientX, e.clientY);
    };
    
    const handleMouseUp = () => setIsClicking(false);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isInteractive = target.matches(
        'a, button, [role="button"], input, textarea, select, [tabindex], [onclick]'
      );
      setIsHovering(isInteractive);
    };

    // Add event listeners
    document.addEventListener("mousemove", updateCursor);
    document.addEventListener("mouseenter", handleMouseEnter);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("mouseover", handleMouseOver);

    // Hide default cursor globally
    if (hideDefaultCursor) {
      // Create and inject global CSS to hide cursor everywhere
      const style = document.createElement('style');
      style.id = 'custom-cursor-hide';
      style.textContent = `
        *, *::before, *::after {
          cursor: none !important;
        }
        html, body {
          cursor: none !important;
        }
      `;
      document.head.appendChild(style);
    }

    return () => {
      document.removeEventListener("mousemove", updateCursor);
      document.removeEventListener("mouseenter", handleMouseEnter);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mouseover", handleMouseOver);
      
      if (rotationTimeoutRef.current) {
        clearTimeout(rotationTimeoutRef.current);
      }
      
      if (returnTimeoutRef.current) {
        clearTimeout(returnTimeoutRef.current);
      }

      // Remove global cursor hiding
      if (hideDefaultCursor) {
        const style = document.getElementById('custom-cursor-hide');
        if (style) {
          style.remove();
        }
      }
    };
  }, [hideDefaultCursor, offset.x, offset.y, updateRotation, returnToOriginal, createExplosion]);

  return {
    position,
    isVisible,
    isClicking,
    isHovering,
    rotation,
    explosionParticles,
  };
};
