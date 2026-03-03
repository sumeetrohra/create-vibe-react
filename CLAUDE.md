# create-vibe-react (CLI)

## What This Is

A CLI tool (`create-vibe-react`) that scaffolds production-ready React 19 + TypeScript + Vite projects. This file documents the CLI's own codebase — not the generated projects.

For details on the AI rules shipped to generated projects, see [AI_RULES.md](./AI_RULES.md).

## Tech Stack (CLI)

- **Language:** TypeScript (ES Modules)
- **CLI framework:** Commander.js
- **Prompts:** prompts (interactive terminal UI)
- **File operations:** fs-extra
- **Shell commands:** execa
- **Spinners:** ora
- **Colors:** chalk

## Project Structure

```
react-cli/
├── src/
│   ├── index.ts              # Entry point — registers CLI commands
│   ├── commands/
│   │   └── init.ts           # Main `init` command — orchestrates all 19 steps
│   ├── steps/                # One file per setup step
│   │   ├── create-project.ts       # Step 1: Create Vite project
│   │   ├── install-deps.ts         # Step 2: Install all dependencies
│   │   ├── setup-typescript.ts     # Step 3: Configure tsconfig
│   │   ├── setup-vite-config.ts    # Step 4: Configure Vite plugins
│   │   ├── setup-tailwind.ts       # Step 5: Tailwind CSS v4
│   │   ├── setup-shadcn.ts         # Step 6: shadcn/ui init + 41 components
│   │   ├── create-folder-structure.ts # Step 7: Create src/ directories
│   │   ├── setup-eslint.ts         # Step 8: Copy ESLint config
│   │   ├── setup-prettier.ts       # Step 9: Prettier config
│   │   ├── setup-husky.ts          # Step 10: Husky + lint-staged
│   │   ├── setup-ai-rules.ts       # Step 11: Copy .cursor/rules + CLAUDE.md
│   │   ├── setup-theme.ts          # Step 12: Theme provider
│   │   ├── setup-i18n.ts           # Step 13: i18next
│   │   ├── setup-playwright.ts     # Step 14: Playwright E2E
│   │   ├── setup-date-utils.ts     # Step 15: datetime-utils
│   │   ├── setup-api-generator.ts  # Step 16: Orval/GraphQL/Buf
│   │   ├── setup-sentry.ts         # Step 17: Sentry integration
│   │   ├── setup-console-overrides.ts # Step 18: Console overrides
│   │   └── setup-base-files.ts     # Step 19: Copy all template src files
│   └── utils/
│       ├── logger.ts          # Colored step logging
│       └── paths.ts           # Template directory path constants
├── templates/
│   ├── ai-rules/              # 20 .mdc files → .cursor/rules/
│   ├── configs/               # ESLint, Prettier, Vitest, Playwright, etc.
│   └── src/                   # Template source files (App.tsx, main.tsx, etc.)
├── bin/
│   └── cli.js                 # npm bin entry point
└── package.json
```

## Key Paths

- **Templates:** `templates/` — all files that get copied into generated projects
- **AI rules:** `templates/ai-rules/` — 20 `.mdc` files for Cursor IDE
- **Config templates:** `templates/configs/` — ESLint, Prettier, Vitest, Playwright configs
- **Source templates:** `templates/src/` — React components, providers, utils
- **Steps:** `src/steps/` — each step is a standalone async function

## Commands

| Command | Description |
|---|---|
| `yarn build` | Compile TypeScript to `dist/` |
| `yarn dev` | Watch mode compilation |
| `yarn start` | Run compiled CLI (`node dist/index.js`) |
| `node dist/index.js init` | Test the `init` command locally |

## How `init` Works

1. Prompts for project name, API type (REST/GraphQL/Buf), and optional Sentry DSN
2. Runs 19 sequential steps, each wrapped in a spinner via `ora`
3. Step order matters — TypeScript and Vite configs must exist before shadcn init
4. Final step creates an initial git commit

## Conventions

- Each step in `src/steps/` exports a single async function
- Steps receive `projectDir` and optionally `apiType` or `projectName`
- Template files are copied verbatim or string-interpolated (project name in i18n, Sentry DSN in .env)
- The CLI itself has no ESLint or tests — it's a build tool, not application code

## Generated Project Conventions

The projects this CLI generates enforce strict rules. See [AI_RULES.md](./AI_RULES.md) for the full list of AI rules, and `templates/configs/eslint.config.js` for the ESLint configuration. Key bans:

- No `useEffect` — use React Query
- No `createContext`/`useContext` — use Zustand
- No `useMemo`/`useCallback`/`React.memo` — React Compiler handles it
- No direct `@sentry/react` — import from `@/modules/sentry`
- No direct `dayjs` — import from `@/shared/utils/datetime-utils`
- No `console.log`/`console.error` — use Sentry
- No `any` — use `unknown` and narrow
- No hardcoded strings in JSX — use i18n
