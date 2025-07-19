"use client";

import { useEffect } from "react";
import { useCursorContext } from "@/components/cursor-provider";

interface UseCursorInteractionsOptions {
  onHover?: () => void;
  onLeave?: () => void;
  text?: string;
}

export const useCursorInteractions = (
  options: UseCursorInteractionsOptions = {}
) => {
  const { setCursorVariant, setCursorText } = useCursorContext();
  const { onHover, onLeave, text = "" } = options;

  const handleMouseEnter = () => {
    setCursorVariant("hover");
    setCursorText(text);
    onHover?.();
  };

  const handleMouseLeave = () => {
    setCursorVariant("default");
    setCursorText("");
    onLeave?.();
  };

  return {
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
  };
};
