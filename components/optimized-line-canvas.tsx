"use client";

import React from "react";

interface OptimizedLineCanvasProps {
  size?: number;
  triangleWidth: number;
  triangleHeight: number;
  isActive?: boolean;
}

/**
 * Static SVG edge-trace for the cursor triangle. The three edges draw in turn
 * using pure CSS keyframe animations (see `.cursor-edge-line`), so there is no
 * interval, no state updates and no remounting per tick.
 */
export const OptimizedLineCanvas: React.FC<OptimizedLineCanvasProps> = ({
  size = 32,
  triangleWidth,
  triangleHeight,
  isActive = true,
}) => {
  if (!isActive) return null;

  const centerX = size / 2;
  const top = { x: centerX, y: (size - triangleHeight) / 2 };
  const bottomLeft = {
    x: centerX - triangleWidth / 2,
    y: (size + triangleHeight) / 2,
  };
  const bottomRight = {
    x: centerX + triangleWidth / 2,
    y: (size + triangleHeight) / 2,
  };

  const edges = [
    { from: top, to: bottomLeft },
    { from: bottomLeft, to: bottomRight },
    { from: bottomRight, to: top },
  ];

  return (
    <svg
      width={size}
      height={size}
      className="pointer-events-none absolute inset-0 overflow-visible"
      aria-hidden
    >
      {edges.map((edge, index) => (
        <line
          key={index}
          x1={edge.from.x}
          y1={edge.from.y}
          x2={edge.to.x}
          y2={edge.to.y}
          pathLength={1}
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="cursor-edge-line"
          style={{ animationDelay: `${index * 0.8}s` }}
        />
      ))}
    </svg>
  );
};
