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

interface DisintegrationFragment {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  rotation: number;
  rotationSpeed: number;
  phase: 'disintegrating' | 'reassembling';
  fragmentType: 'topEdge' | 'leftEdge' | 'rightEdge' | 'centerDot';
  scale: number;
}

export const useCustomCursor = (options: UseCustomCursorOptions = {}) => {
  const { hideDefaultCursor = true, offset = { x: 0, y: 0 } } = options;
  const [position, setPosition] = useState<CursorPosition>({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [rotation, setRotation] = useState(-30);
  const [disintegrationFragments, setDisintegrationFragments] = useState<
    DisintegrationFragment[]
  >([]);
  const [isDisintegrating, setIsDisintegrating] = useState(false);

  const lastPositionRef = useRef<CursorPosition>({ x: 0, y: 0 });
  const velocityRef = useRef({ x: 0, y: 0 });
  const rotationTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const returnTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const lastUpdateTimeRef = useRef<number>(Date.now());
  const isMovingRef = useRef(false);
  const fragmentIdRef = useRef(0);
  const returnAnimationRef = useRef<number | undefined>(undefined);

  // Create disintegration effect - triangle edges break down
  const createDisintegration = useCallback(() => {
    const currentPosition = lastPositionRef.current;
    const currentRotation = rotation;
    const fragments: DisintegrationFragment[] = [];
    
    setIsDisintegrating(true);
    
    // Calculate triangle center position
    const centerX = currentPosition.x + offset.x + 16;
    const centerY = currentPosition.y + offset.y + 16;
    
    // Create edge fragments and center dot
    const fragmentTypes: Array<'topEdge' | 'leftEdge' | 'rightEdge' | 'centerDot'> = 
      ['topEdge', 'leftEdge', 'rightEdge', 'centerDot'];
    
    fragmentTypes.forEach((type, i) => {
      let angle, speed, distance;
      
      if (type === 'centerDot') {
        // Center dot stays in place initially
        angle = 0;
        speed = 0;
        distance = 0;
      } else {
        // Edge fragments move outward from center - increased speed by 15%
        angle = (i / 3) * Math.PI * 2 + (currentRotation * Math.PI / 180) + Math.random() * 0.2;
        speed = (1.5 + Math.random() * 1) * 0.805; // Was 0.7 (30% slower), now 0.805 (15% faster than 0.7)
        distance = 40 + Math.random() * 20;
      }
      
      const life = 204; // Reduced from 234 to make it 15% faster (234 / 1.15 ≈ 204)
      
      const fragment: DisintegrationFragment = {
        id: fragmentIdRef.current++,
        x: centerX,
        y: centerY,
        targetX: centerX,
        targetY: centerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        rotation: currentRotation + (Math.random() - 0.5) * 30,
        rotationSpeed: (Math.random() - 0.5) * 2 * 0.805, // Increased by 15% from 0.7
        phase: 'disintegrating',
        fragmentType: type,
        scale: type === 'centerDot' ? 0.3 : 0.8
      };
      
      fragments.push(fragment);
    });

    setDisintegrationFragments(fragments);
  }, [offset, rotation]);

  // Update fragments animation
  useEffect(() => {
    if (disintegrationFragments.length === 0) return;

    let animationId: number;

    const animateFragments = () => {
      setDisintegrationFragments((prev) => {
        const updated = prev.map((fragment) => {
          const lifeRatio = fragment.life / fragment.maxLife;
          let newFragment = { ...fragment };
          
          // Phase transition at 50% life remaining for smoother effect
          if (lifeRatio > 0.5 && fragment.phase === 'disintegrating') {
            // Disintegrating phase - fragments move outward with increased speed
            if (fragment.fragmentType !== 'centerDot') {
              newFragment.x += fragment.vx;
              newFragment.y += fragment.vy;
              newFragment.vx *= 0.968; // Faster deceleration (was 0.972, now 15% faster)
              newFragment.vy *= 0.968;
            }
            newFragment.rotation += fragment.rotationSpeed;
            newFragment.rotationSpeed *= 0.984; // Faster rotation slowdown (was 0.986, now 15% faster)
            
            // Scale effect for edge fragments
            if (fragment.fragmentType !== 'centerDot') {
              newFragment.scale = 0.8 + (1 - lifeRatio) * 0.3;
            }
          } else if (lifeRatio <= 0.5 && fragment.phase === 'disintegrating') {
            // Switch to reassembling phase
            newFragment.phase = 'reassembling';
          }
          
          if (fragment.phase === 'reassembling') {
            // Reassembling phase - fragments return to center faster
            const returnSpeed = 0.0644; // Faster return speed (was 0.056, now 15% faster)
            const dx = fragment.targetX - fragment.x;
            const dy = fragment.targetY - fragment.y;
            
            newFragment.x += dx * returnSpeed;
            newFragment.y += dy * returnSpeed;
            
            // Gradually return rotation to original
            const targetRotation = -30;
            const rotDiff = targetRotation - fragment.rotation;
            let adjustedRotDiff = rotDiff;
            if (adjustedRotDiff > 180) adjustedRotDiff -= 360;
            if (adjustedRotDiff < -180) adjustedRotDiff += 360;
            
            newFragment.rotation += adjustedRotDiff * 0.0483; // Faster rotation return (was 0.042, now 15% faster)
            
            // Scale back to normal
            const reassembleRatio = (0.5 - lifeRatio) / 0.5;
            if (fragment.fragmentType === 'centerDot') {
              newFragment.scale = 0.3 + reassembleRatio * 0.4;
            } else {
              newFragment.scale = Math.max(0.8, 1.1 - reassembleRatio * 0.3);
            }
          }
          
          newFragment.life -= 1;
          return newFragment;
        });
        
        const remainingFragments = updated.filter((fragment) => fragment.life > 0);
        
        if (remainingFragments.length === 0) {
          setIsDisintegrating(false);
        }
        
        if (remainingFragments.length > 0) {
          animationId = requestAnimationFrame(animateFragments);
        }

        return remainingFragments;
      });
    };

    animationId = requestAnimationFrame(animateFragments);

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [disintegrationFragments.length]);

  // Smooth rotation update for better direction pointing
  const updateRotation = useCallback((deltaX: number, deltaY: number) => {
    const speed = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    // Clear return timeout and animation when moving
    if (returnTimeoutRef.current) {
      clearTimeout(returnTimeoutRef.current);
      returnTimeoutRef.current = undefined;
    }
    if (returnAnimationRef.current) {
      cancelAnimationFrame(returnAnimationRef.current);
      returnAnimationRef.current = undefined;
    }

    // Only update rotation if moving fast enough
    if (speed > 1.5) {
      isMovingRef.current = true;
      const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
      const targetRotation = angle + 90;

      setRotation((prev) => {
        let diff = targetRotation - prev;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;
        return prev + diff * 0.25;
      });
    }
  }, []);

  // Improved return to original position - Enhanced for better reliability
  const returnToOriginal = useCallback(() => {
    isMovingRef.current = false;

    const smoothReturn = () => {
      setRotation((prev) => {
        const diff = -30 - prev;
        let adjustedDiff = diff;
        if (adjustedDiff > 180) adjustedDiff -= 360;
        if (adjustedDiff < -180) adjustedDiff += 360;

        const newRotation = prev + adjustedDiff * 0.2; // Slightly faster return (was 0.15)

        // Continue animation if not close enough
        if (Math.abs(adjustedDiff) > 0.5) { // More precise threshold (was 1)
          returnAnimationRef.current = requestAnimationFrame(smoothReturn);
        } else {
          setRotation(-30); // Ensure exact -30 degrees
          returnAnimationRef.current = undefined;
        }

        return newRotation;
      });
    };

    returnAnimationRef.current = requestAnimationFrame(smoothReturn);
  }, []);

  useEffect(() => {
    const updateCursor = (e: MouseEvent) => {
      const now = Date.now();
      const deltaTime = now - lastUpdateTimeRef.current;

      const newPosition = {
        x: e.clientX + offset.x,
        y: e.clientY + offset.y,
      };

      const deltaX = newPosition.x - lastPositionRef.current.x;
      const deltaY = newPosition.y - lastPositionRef.current.y;

      if (deltaTime > 0) {
        velocityRef.current = {
          x: deltaX * 0.4 + velocityRef.current.x * 0.6,
          y: deltaY * 0.4 + velocityRef.current.y * 0.6,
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

      updateRotation(deltaX, deltaY);

      // Set timeout to return to original position - Reduced timeout for faster response
      returnTimeoutRef.current = setTimeout(() => {
        returnToOriginal();
      }, 100); // Reduced from 150ms to 100ms for more responsive return
    };

    const handleMouseEnter = () => setIsVisible(true);
    const handleMouseLeave = () => setIsVisible(false);

    const handleMouseDown = (e: MouseEvent) => {
      setIsClicking(true);
      createDisintegration();
    };

    const handleMouseUp = () => setIsClicking(false);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isInteractive = target.matches(
        'a, button, [role="button"], input, textarea, select, [tabindex], [onclick]'
      );
      setIsHovering(isInteractive);
    };

    document.addEventListener("mousemove", updateCursor);
    document.addEventListener("mouseenter", handleMouseEnter);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("mouseover", handleMouseOver);

    if (hideDefaultCursor) {
      const style = document.createElement("style");
      style.id = "custom-cursor-hide";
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
      if (returnAnimationRef.current) {
        cancelAnimationFrame(returnAnimationRef.current);
      }

      if (hideDefaultCursor) {
        const style = document.getElementById("custom-cursor-hide");
        if (style) {
          style.remove();
        }
      }
    };
  }, [
    hideDefaultCursor,
    offset.x,
    offset.y,
    updateRotation,
    returnToOriginal,
    createDisintegration,
  ]);

  return {
    position,
    isVisible,
    isClicking,
    isHovering,
    rotation,
    disintegrationFragments,
    isDisintegrating,
  };
};
