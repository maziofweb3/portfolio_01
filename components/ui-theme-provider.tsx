"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import {
  DEFAULT_UI_THEME,
  UI_THEMES,
  UI_THEME_COOKIE,
  getUiTheme,
  resolveUiTheme,
  type UiThemeDefinition,
  type UiThemeId,
} from "@/lib/ui-themes/registry";

interface UiThemeContextValue {
  themeId: UiThemeId;
  theme: UiThemeDefinition;
  themes: readonly UiThemeDefinition[];
  isEditorial: boolean;
  isWorkbench: boolean;
  isPrint: boolean;
  isUnslopped: boolean;
  setTheme: (nextId: UiThemeId) => void;
}

const UiThemeContext = createContext<UiThemeContextValue | null>(null);

function persistThemeCookie(themeId: UiThemeId) {
  if (typeof document === "undefined") return;
  document.cookie = `${UI_THEME_COOKIE}=${encodeURIComponent(
    themeId
  )}; path=/; max-age=31536000; samesite=lax`;
}

export function UiThemeProvider({
  initialTheme = DEFAULT_UI_THEME,
  children,
}: {
  initialTheme?: UiThemeId;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isCms = pathname === "/cms" || pathname?.startsWith("/cms/");
  const [prevInitial, setPrevInitial] = useState(initialTheme);
  const [themeId, setThemeId] = useState<UiThemeId>(() =>
    resolveUiTheme(initialTheme)
  );

  // Sync if server-provided initialTheme changes (e.g. via ?theme= link).
  if (prevInitial !== initialTheme) {
    setPrevInitial(initialTheme);
    setThemeId(resolveUiTheme(initialTheme));
  }

  // Keep <html data-ui-theme> synchronized, forcing classic terminal tokens on /cms.
  useEffect(() => {
    const effective: UiThemeId = isCms ? DEFAULT_UI_THEME : themeId;
    document.documentElement.dataset.uiTheme = effective;
  }, [themeId, isCms]);

  const setTheme = useCallback((nextId: UiThemeId) => {
    const resolved = resolveUiTheme(nextId);
    setThemeId(resolved);
    persistThemeCookie(resolved);
    if (typeof document !== "undefined") {
      document.documentElement.dataset.uiTheme = resolved;
    }
  }, []);

  const effectiveId: UiThemeId = isCms ? DEFAULT_UI_THEME : themeId;
  const theme = useMemo(() => getUiTheme(effectiveId), [effectiveId]);

  const value = useMemo<UiThemeContextValue>(
    () => ({
      themeId: effectiveId,
      theme,
      themes: UI_THEMES,
      isEditorial: theme.layoutVariant === "editorial",
      isWorkbench: theme.layoutVariant === "workbench",
      isPrint: theme.layoutVariant === "print",
      isUnslopped: theme.layoutVariant !== "terminal",
      setTheme,
    }),
    [effectiveId, theme, setTheme]
  );

  return (
    <UiThemeContext.Provider value={value}>{children}</UiThemeContext.Provider>
  );
}

export function useUiTheme(): UiThemeContextValue {
  const ctx = useContext(UiThemeContext);
  if (!ctx) {
    const fallback = getUiTheme(DEFAULT_UI_THEME);
    return {
      themeId: DEFAULT_UI_THEME,
      theme: fallback,
      themes: UI_THEMES,
      isEditorial: false,
      isWorkbench: false,
      isPrint: false,
      isUnslopped: false,
      setTheme: () => {},
    };
  }
  return ctx;
}
