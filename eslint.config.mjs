import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Vendored shadcn primitives and the unused legacy tethered background
    // predate the React Compiler lint rules; keep them lint-clean without
    // rewriting third-party component code.
    files: ["components/ui/**/*.{ts,tsx}", "hooks/use-mobile.tsx", "components/tethered-BG-animation.tsx"],
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/purity": "off",
      "react-hooks/refs": "off",
      "prefer-const": "off",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "dist/**",
    "next-env.d.ts",
  ]),
]);
