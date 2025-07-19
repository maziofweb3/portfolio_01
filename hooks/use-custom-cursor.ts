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

export const useCustomCursor = (options: UseCustomCursorOptions = {}) => {
  const { hideDefaultCursor = true, offset = { x: 0, y: 0 } } = options;
  const [position, setPosition] = useState<CursorPosition>({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [rotation, setRotation] = useState(-30);
  
  const lastPositionRef = useRef<CursorPosition>({ x: 0, y: 0 });
  const velocityRef = useRef({ x: 0, y: 0 });
  const rotationTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const returnTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const lastUpdateTimeRef = useRef<number>(Date.now());
  const isMovingRef = useRef(false);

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
    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isInteractive = target.matches(
        'a, button, [role="button"], input, textarea, select, [tabindex]'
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

    // Hide default cursor
    if (hideDefaultCursor) {
      document.body.style.cursor = "none";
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

      if (hideDefaultCursor) {
        document.body.style.cursor = "auto";
      }
    };
  }, [hideDefaultCursor, offset.x, offset.y, updateRotation, returnToOriginal]);

  return {
    position,
    isVisible,
    isClicking,
    isHovering,
    rotation,
  };
};
