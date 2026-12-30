export type UiThemeId = "terminal" | "editorial" | "workbench" | "print";
export type UiLayoutVariant = "terminal" | "editorial" | "workbench" | "print";

export interface UiThemeFeatures {
  customCursor: boolean;
  pointerVariant: UiLayoutVariant;
  gridBackground: boolean;
  auraOverlay: boolean;
  physicsTechStack: boolean;
  typeAnimation: boolean;
  bracketDecorators: boolean;
}

export interface UiThemeDefinition {
  id: UiThemeId;
  label: string;
  description: string;
  layoutVariant: UiLayoutVariant;
  swatches: {
    lightSurface: string;
    darkSurface: string;
    accent: string;
  };
  features: UiThemeFeatures;
}

export const UI_THEME_COOKIE = "ui_theme";
export const UI_THEME_HEADER = "x-ui-theme";
export const DEFAULT_UI_THEME: UiThemeId = "terminal";

/**
 * Single source of truth for all public UI themes.
 *
 * Adding a new visual theme later takes two steps:
 *   1. Add scoped light & `.dark` CSS tokens under `html[data-ui-theme="<id>"]`
 *      in `app/themes/<id>.css` and import it in `app/layout.tsx`.
 *   2. Register a new entry in `UI_THEMES` below (and extend `UiThemeId`).
 */
export const UI_THEMES: readonly UiThemeDefinition[] = [
  {
    id: "terminal",
    label: "Terminal",
    description: "Classic monospace grid interface",
    layoutVariant: "terminal",
    swatches: {
      lightSurface: "#FAFAFA",
      darkSurface: "#0A0A0B",
      accent: "#8B5CF6",
    },
    features: {
      customCursor: true,
      pointerVariant: "terminal",
      gridBackground: true,
      auraOverlay: true,
      physicsTechStack: true,
      typeAnimation: true,
      bracketDecorators: true,
    },
  },
  {
    id: "editorial",
    label: "Editorial",
    description: "Warm stone, serif display, calm chrome",
    layoutVariant: "editorial",
    swatches: {
      lightSurface: "#F7F4EE",
      darkSurface: "#161513",
      accent: "#B84A27",
    },
    features: {
      customCursor: true,
      pointerVariant: "editorial",
      gridBackground: false,
      auraOverlay: false,
      physicsTechStack: false,
      typeAnimation: false,
      bracketDecorators: false,
    },
  },
  {
    id: "workbench",
    label: "Workbench",
    description: "Dark tmux-style shell, sidebar & tables",
    layoutVariant: "workbench",
    swatches: {
      lightSurface: "#0B0D0E",
      darkSurface: "#0B0D0E",
      accent: "#9AC79A",
    },
    features: {
      customCursor: true,
      pointerVariant: "workbench",
      gridBackground: false,
      auraOverlay: false,
      physicsTechStack: false,
      typeAnimation: false,
      bracketDecorators: false,
    },
  },
  {
    id: "print",
    label: "Print",
    description: "Warm paper masthead, oversized serif, spreads",
    layoutVariant: "print",
    swatches: {
      lightSurface: "#F4EEE3",
      darkSurface: "#171411",
      accent: "#AD4A22",
    },
    features: {
      customCursor: true,
      pointerVariant: "print",
      gridBackground: false,
      auraOverlay: false,
      physicsTechStack: false,
      typeAnimation: false,
      bracketDecorators: false,
    },
  },
] as const;

const THEME_MAP = new Map<UiThemeId, UiThemeDefinition>(
  UI_THEMES.map((theme) => [theme.id, theme])
);

export function isValidUiTheme(value: unknown): value is UiThemeId {
  return typeof value === "string" && THEME_MAP.has(value as UiThemeId);
}

export function resolveUiTheme(value: string | null | undefined): UiThemeId {
  if (isValidUiTheme(value)) return value;
  return DEFAULT_UI_THEME;
}

export function getUiTheme(id: UiThemeId): UiThemeDefinition {
  return THEME_MAP.get(id) ?? UI_THEMES[0];
}

const PRESERVED_ACRONYMS = new Set([
  "FAQ",
  "USD",
  "ETH",
  "NFT",
  "AI",
  "IT",
  "API",
  "MCP",
  "SEO",
  "PWA",
  "SDK",
  "CMS",
  "UI",
  "UX",
  "LAN",
  "NDA",
]);

/**
 * Cleans cosmetic terminal wrappers (`[Title]`, `> ...subtitle`) from stored
 * CMS copy at render time so modern themes stay clean without mutating
 * stored Supabase records needed by the Terminal theme.
 */
export function stripTerminalDecorators(raw: string): string {
  let value = (raw || "").trim();
  if (!value) return "";

  if (value.startsWith("[") && value.endsWith("]")) {
    value = value.slice(1, -1).trim();
  }

  value = value.replace(/^>\s*/, "").trim();
  value = value.replace(/^\.{2,3}\s*/, "").trim();

  const letters = value.replace(/[^A-Za-z]/g, "");
  if (
    letters.length >= 4 &&
    value === value.toUpperCase() &&
    !PRESERVED_ACRONYMS.has(value)
  ) {
    const words = value.split(/\s+/).map((word, index) => {
      const bare = word.replace(/[^A-Za-z]/g, "");
      if (PRESERVED_ACRONYMS.has(bare)) return word;
      const lower = word.toLowerCase();
      return index === 0
        ? lower.charAt(0).toUpperCase() + lower.slice(1)
        : lower;
    });
    value = words.join(" ");
  } else if (value.length > 0 && /^[a-z]/.test(value)) {
    value = value.charAt(0).toUpperCase() + value.slice(1);
  }

  return value;
}

/**
 * Removes trailing periods on short headings/subtitles per unslop copy rules,
 * leaving multi-sentence paragraphs intact.
 */
export function trimShortPeriod(raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  const sentences = value.split(/[.!?]+\s+/).filter(Boolean);
  if (sentences.length <= 1 && value.endsWith(".") && !value.endsWith("...")) {
    return value.slice(0, -1);
  }
  return value;
}
