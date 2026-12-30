"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUiTheme } from "@/components/ui-theme-provider";

export function ModeToggle() {
  const { setTheme } = useTheme();
  const { isUnslopped } = useUiTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={
            isUnslopped
              ? "h-9 w-9 rounded-md border border-transparent text-muted-foreground hover:border-border hover:bg-secondary/60 hover:text-foreground"
              : "rounded-full"
          }
        >
          <Sun
            className={
              isUnslopped
                ? "h-4 w-4 rotate-0 scale-100 transition-transform duration-150 dark:-rotate-90 dark:scale-0"
                : "h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"
            }
            strokeWidth={1.5}
          />
          <Moon
            className={
              isUnslopped
                ? "absolute h-4 w-4 rotate-90 scale-0 transition-transform duration-150 dark:rotate-0 dark:scale-100"
                : "absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
            }
            strokeWidth={1.5}
          />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className={isUnslopped ? "rounded-xl border border-border p-1" : undefined}
      >
        <DropdownMenuItem onClick={() => setTheme("light")}>
          Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
