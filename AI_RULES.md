# AI Rules

This project generates **20 AI rule files** that are copied into the scaffolded project at `.cursor/rules/`. These rules ensure AI coding assistants (Cursor, Copilot, etc.) follow the same strict conventions enforced by ESLint and the project's architecture.

## How It Works

When `create-vibe-react init` runs, it copies all `.mdc` files from `templates/ai-rules/` into the generated project's `.cursor/rules/` directory. Each rule file uses Cursor's MDC format with frontmatter that specifies which file globs the rule applies to.

## Rule Files

| File | Applies To | Description |
|---|---|---|
| `golden-rules.mdc` | `**/*.ts, **/*.tsx` | Core non-negotiable standards that apply to all code |
| `api-generation.mdc` | `src/api/**/*.ts, **/*.tsx` | Working with auto-generated API hooks and the code generation pipeline |
| `avoid-custom-events.mdc` | `**/*.ts, **/*.tsx` | Prohibits `CustomEvent` and custom event listeners in favor of React-native patterns |
| `datetime-utils.mdc` | `**/*.ts, **/*.tsx` | Date and time handling via the project's `datetime-utils` module |
| `design-system-usage.mdc` | `**/*.tsx` | Using design system components, icons, and tokens consistently |
| `error-handling.mdc` | `**/*.ts, **/*.tsx` | Error handling patterns using typed errors, Sentry, and toast notifications |
| `i18n-usage.mdc` | `**/*.tsx, **/*.ts` | Internationalization rules for all user-facing text using `react-i18next` |
| `jsdoc-documentation.mdc` | `**/*.ts, **/*.tsx` | Mandatory JSDoc on all exported functions, components, hooks, types, interfaces, and enums |
| `lazy-loading.mdc` | `**/*.tsx, **/routes/**/*.ts` | Lazy loading patterns using `React.lazy()` and `Suspense` for code splitting |
| `project-structure.mdc` | `**/*.ts, **/*.tsx` | File naming conventions, import ordering, and folder structure rules |
| `react-compiler.mdc` | `**/*.tsx, **/*.ts` | Working with React Compiler (automatic memoization) |
| `react-purity-immutability.mdc` | `**/*.tsx, **/*.ts` | Component purity, idempotency, and immutable data patterns |
| `react-query-usage.mdc` | `**/*.ts, **/*.tsx` | Optional conventions when using React Query (TanStack Query) for API data fetching |
| `sentry-usage.mdc` | `**/*.ts, **/*.tsx` | Error reporting and monitoring via the Sentry module wrapper |
| `solid-principles.mdc` | `**/*.ts, **/*.tsx` | Pragmatic application of SOLID principles with simplicity-first approach |
| `testing.mdc` | `**/*.test.ts, **/*.test.tsx` | Testing conventions using Vitest and React Testing Library |
| `theme-colors.mdc` | `**/*.tsx, **/*.ts, **/*.css` | Enforces semantic CSS variable color tokens instead of hardcoded colors |
| `ts-naming.mdc` | `**/*.ts, **/*.tsx` | TypeScript naming conventions for types, interfaces, enums, and constants |
| `zod-validation.mdc` | `**/*.schema.ts, **/*.tsx` | Zod schema validation patterns with React Hook Form integration |
| `zustand-stores.mdc` | `**/*.store.ts, **/*.store.tsx` | Patterns and conventions for Zustand state management stores |

## Editing Rules

All rule templates live in **`templates/ai-rules/`**. To modify a rule:

1. Edit the `.mdc` file in `templates/ai-rules/`
2. Rebuild the CLI: `yarn build`
3. The updated rule will be included in all newly scaffolded projects

## MDC Format

Each file follows Cursor's MDC rule format:

```markdown
---
description: Short description of what the rule enforces.
globs: "**/*.ts,**/*.tsx"
---

# Rule Title

Rule content in markdown...
```

- **`description`** — shown in Cursor's rule picker
- **`globs`** — file patterns where the rule is active

## Relationship to ESLint

These AI rules complement the ESLint config (`templates/configs/eslint.config.js`). While ESLint catches violations at commit time via the pre-commit hook, the AI rules guide code generation so violations are avoided in the first place. Key overlapping concerns:

- No `useEffect` for data fetching (ESLint rule + `golden-rules.mdc`)
- No direct `dayjs` imports (ESLint rule + `datetime-utils.mdc`)
- No direct `@sentry/react` imports (ESLint rule + `sentry-usage.mdc`)
- No `console.log` (ESLint rule + `error-handling.mdc`)
- No hardcoded strings in JSX (ESLint rule + `i18n-usage.mdc`)
- No `React.memo`/`useMemo`/`useCallback` (ESLint rule + `react-compiler.mdc`)
