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
  allThemes: readonly UiThemeDefinition[];
  defaultTheme: UiThemeId;
  showThemeSwitcher: boolean;
  isCms: boolean;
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
  defaultTheme = DEFAULT_UI_THEME,
  enabledThemes,
  showThemeSwitcher = true,
  children,
}: {
  initialTheme?: UiThemeId;
  defaultTheme?: UiThemeId;
  enabledThemes?: readonly UiThemeId[];
  showThemeSwitcher?: boolean;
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

  const availableThemes = useMemo<readonly UiThemeDefinition[]>(() => {
    if (isCms || !enabledThemes || enabledThemes.length === 0) {
      return UI_THEMES;
    }
    const allowed = new Set(enabledThemes);
    const filtered = UI_THEMES.filter((item) => allowed.has(item.id));
    return filtered.length > 0 ? filtered : UI_THEMES;
  }, [isCms, enabledThemes]);

  const effectiveId: UiThemeId = useMemo(() => {
    if (isCms) return themeId;
    if (availableThemes.some((item) => item.id === themeId)) {
      return themeId;
    }
    if (availableThemes.some((item) => item.id === defaultTheme)) {
      return defaultTheme;
    }
    return availableThemes[0].id;
  }, [isCms, themeId, availableThemes, defaultTheme]);

  // Keep <html data-ui-theme> synchronized across both public pages and /cms.
  useEffect(() => {
    document.documentElement.dataset.uiTheme = effectiveId;
  }, [effectiveId]);

  const setTheme = useCallback((nextId: UiThemeId) => {
    const resolved = resolveUiTheme(nextId);
    setThemeId(resolved);
    persistThemeCookie(resolved);
    if (typeof document !== "undefined") {
      document.documentElement.dataset.uiTheme = resolved;
    }
  }, []);

  const theme = useMemo(() => getUiTheme(effectiveId), [effectiveId]);

  const value = useMemo<UiThemeContextValue>(
    () => ({
      themeId: effectiveId,
      theme,
      themes: availableThemes,
      allThemes: UI_THEMES,
      defaultTheme,
      showThemeSwitcher,
      isCms,
      isEditorial: theme.layoutVariant === "editorial",
      isWorkbench: theme.layoutVariant === "workbench",
      isPrint: theme.layoutVariant === "print",
      isUnslopped: theme.layoutVariant !== "terminal",
      setTheme,
    }),
    [
      effectiveId,
      theme,
      availableThemes,
      defaultTheme,
      showThemeSwitcher,
      isCms,
      setTheme,
    ]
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
      allThemes: UI_THEMES,
      defaultTheme: DEFAULT_UI_THEME,
      showThemeSwitcher: true,
      isCms: false,
      isEditorial: false,
      isWorkbench: false,
      isPrint: false,
      isUnslopped: false,
      setTheme: () => {},
    };
  }
  return ctx;
}
