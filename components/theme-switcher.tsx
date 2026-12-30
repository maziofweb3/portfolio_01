"use client";

import { Check, ChevronDown } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUiTheme } from "@/components/ui-theme-provider";

function ThemeSwatch({
  surface,
  accent,
}: {
  surface: string;
  accent: string;
}) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-border"
      style={{ backgroundColor: surface }}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: accent }}
      />
    </span>
  );
}

export function ThemeSwitcher({
  compact = false,
  forceShow = false,
}: {
  compact?: boolean;
  forceShow?: boolean;
}) {
  const {
    theme,
    themes,
    showThemeSwitcher,
    isCms,
    setTheme,
    isUnslopped,
    isWorkbench,
  } = useUiTheme();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark" || isWorkbench;

  if (!forceShow && !isCms && (!showThemeSwitcher || themes.length <= 1)) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          aria-label={`Switch UI theme (current: ${theme.label})`}
          className={
            isWorkbench
              ? "h-8 gap-2 rounded border-input bg-secondary/70 px-2.5 text-xs font-normal text-foreground hover:border-foreground/30 hover:bg-secondary"
              : isUnslopped
                ? "h-9 gap-2 rounded-md border-border bg-secondary/50 px-2.5 text-xs font-medium text-foreground hover:border-foreground/20 hover:bg-secondary"
                : "h-9 gap-2 px-2.5"
          }
        >
          <ThemeSwatch
            surface={
              isDark ? theme.swatches.darkSurface : theme.swatches.lightSurface
            }
            accent={theme.swatches.accent}
          />
          {!compact && <span>{theme.label}</span>}
          <ChevronDown
            className="h-3.5 w-3.5 text-muted-foreground"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className={
          isWorkbench
            ? "w-64 rounded border border-border bg-popover p-1.5"
            : isUnslopped
              ? "w-64 rounded-xl border border-border bg-popover p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-none"
              : "w-64"
        }
      >
        <DropdownMenuLabel
          className={
            isUnslopped
              ? "px-2 py-1.5 text-xs font-medium text-muted-foreground"
              : "font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
          }
        >
          Interface theme
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {themes.map((item) => {
          const active = item.id === theme.id;
          return (
            <DropdownMenuItem
              key={item.id}
              onClick={() => setTheme(item.id)}
              className={
                isUnslopped
                  ? `flex cursor-pointer items-start gap-2.5 rounded-md px-2.5 py-2 transition-colors ${
                      active ? "bg-secondary/80" : ""
                    }`
                  : "flex cursor-pointer items-start gap-2.5 py-2"
              }
            >
              <span className="mt-0.5">
                <ThemeSwatch
                  surface={
                    isDark
                      ? item.swatches.darkSurface
                      : item.swatches.lightSurface
                  }
                  accent={item.swatches.accent}
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium leading-tight text-foreground">
                  {item.label}
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                  {item.description}
                </span>
              </span>
              {active && (
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
