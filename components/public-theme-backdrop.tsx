"use client";

import Image from "next/image";
import GridBackground from "@/components/grid-background";
import { CustomCursor } from "@/components/custom-cursor";
import { ThemePointer } from "@/components/theme-pointer";
import { useUiTheme } from "@/components/ui-theme-provider";

export function PublicThemeBackdrop({
  backgroundImage,
  showCustomPointer = true,
}: {
  backgroundImage: string;
  showCustomPointer?: boolean;
}) {
  const { theme } = useUiTheme();
  const pointerEnabled = showCustomPointer && theme.features.customCursor;

  return (
    <>
      {theme.features.gridBackground && <GridBackground />}

      {theme.features.auraOverlay && (
        <div
          aria-hidden="true"
          className="hidden md:block fixed right-0 top-0 h-screen pointer-events-none z-0"
          style={{
            width: "37%",
            WebkitMaskImage:
              "radial-gradient(ellipse at right center, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 20%, rgba(0,0,0,0.1) 32.5%, transparent 70%)",
            maskImage:
              "radial-gradient(ellipse at right center, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 20%, rgba(0,0,0,0.1) 32.5%, transparent 70%)",
          }}
        >
          <Image
            src={backgroundImage}
            alt=""
            fill
            sizes="37vw"
            className="object-cover"
            style={{ filter: "saturate(1.3) brightness(0.85) blur(2px)" }}
            quality={75}
          />
        </div>
      )}

      {pointerEnabled && theme.features.pointerVariant === "terminal" && (
        <CustomCursor />
      )}
      {pointerEnabled && theme.features.pointerVariant !== "terminal" && (
        <ThemePointer
          key={theme.features.pointerVariant}
          variant={theme.features.pointerVariant}
        />
      )}
    </>
  );
}
