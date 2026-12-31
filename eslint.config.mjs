import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // カード(src/cards)では、$ で始まる名前が「図のためだけの行」の印。値を使わないことがある。確かめの式の、使わない引数は _ で始める。
    files: ["src/cards/**/*.ts"],
    rules: { "@typescript-eslint/no-unused-vars": ["warn", { varsIgnorePattern: "^[$]", argsIgnorePattern: "^_", destructuredArrayIgnorePattern: "^[$_]" }] },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Reference-only Claude Code skill bundle — not part of the shipped app.
    "web-production-skill/**",
  ]),
]);

export default eslintConfig;
