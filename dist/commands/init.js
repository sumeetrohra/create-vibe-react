import prompts from 'prompts';
import ora from 'ora';
import { logger } from '../utils/logger.js';
import { createProject } from '../steps/create-project.js';
import { installDeps } from '../steps/install-deps.js';
import { setupTailwind } from '../steps/setup-tailwind.js';
import { setupShadcn } from '../steps/setup-shadcn.js';
import { createStructure } from '../steps/create-structure.js';
import { setupEslint } from '../steps/setup-eslint.js';
import { setupPrettier } from '../steps/setup-prettier.js';
import { setupTypescript } from '../steps/setup-typescript.js';
import { setupVite } from '../steps/setup-vite.js';
import { setupHusky } from '../steps/setup-husky.js';
import { setupAiRules } from '../steps/setup-ai-rules.js';
import { setupTheme } from '../steps/setup-theme.js';
import { setupI18n } from '../steps/setup-i18n.js';
import { setupPlaywright } from '../steps/setup-playwright.js';
import { setupDateUtils } from '../steps/setup-date-utils.js';
import { setupApiGenerator } from '../steps/setup-api-generator.js';
import { setupSentry } from '../steps/setup-sentry.js';
import { setupConsoleOverrides } from '../steps/setup-console-overrides.js';
import { createBaseFiles } from '../steps/create-base-files.js';
import { exec } from '../utils/exec.js';
const TOTAL_STEPS = 19;
async function runStep(step, description, fn) {
    const spinner = ora(`[${step}/${TOTAL_STEPS}] ${description}`).start();
    try {
        await fn(spinner);
        spinner.succeed(`[${step}/${TOTAL_STEPS}] ${description}`);
    }
    catch (error) {
        spinner.fail(`[${step}/${TOTAL_STEPS}] ${description}`);
        throw error;
    }
}
export async function initCommand() {
    logger.title('React CLI — Project Scaffolding');
    const response = await prompts([
        {
            type: 'text',
            name: 'projectName',
            message: 'Project name:',
            initial: 'my-app',
            validate: (value) => /^[a-z0-9-]+$/.test(value)
                ? true
                : 'Project name must be lowercase alphanumeric with hyphens only',
        },
        {
            type: 'select',
            name: 'apiType',
            message: 'API setup:',
            choices: [
                {
                    title: 'No schema generator (configure later)',
                    description: 'Best for Firebase, Supabase, or custom API wiring',
                    value: 'none',
                },
                {
                    title: 'REST OpenAPI spec',
                    description: 'Generate hooks from OpenAPI/Swagger spec using Orval',
                    value: 'rest',
                },
                {
                    title: 'GraphQL schema',
                    description: 'Generate typed hooks from GraphQL schema',
                    value: 'graphql',
                },
                {
                    title: 'Buf protobuf',
                    description: 'Generate Connect-RPC hooks from protobuf definitions',
                    value: 'protobuf',
                },
                {
                    title: 'Firebase (Zod schema-driven)',
                    description: 'Single Zod source of truth → typed callables + React Query hooks',
                    value: 'firebase',
                },
            ],
        },
        {
            type: 'text',
            name: 'sentryDsn',
            message: 'Sentry DSN (leave empty to configure later):',
            initial: '',
        },
    ]);
    if (!response.projectName) {
        logger.error('Setup cancelled.');
        process.exit(1);
    }
    const { projectName, apiType, sentryDsn } = response;
    if (!apiType) {
        logger.error('Setup cancelled.');
        process.exit(1);
    }
    console.log('');
    const apiSetupMessage = apiType === 'none'
        ? 'with no API generator'
        : apiType === 'firebase'
            ? 'with Firebase (Zod codegen)'
            : `with ${apiType} API generator`;
    logger.info(`Creating project "${projectName}" ${apiSetupMessage}...\n`);
    let projectDir;
    // Step 1: Create Vite project
    await runStep(1, 'Creating Vite project', async () => {
        projectDir = await createProject(projectName);
    });
    projectDir = projectDir;
    // Step 2: Install dependencies
    await runStep(2, 'Installing dependencies', async (spinner) => {
        await installDeps(projectDir, apiType, (message) => {
            spinner.text = `[2/${TOTAL_STEPS}] Installing dependencies — ${message}`;
        });
    });
    // Step 3: Setup TypeScript (must come before shadcn — needs @ alias)
    await runStep(3, 'Configuring TypeScript with @ alias', async () => {
        await setupTypescript(projectDir);
    });
    // Step 4: Setup Vite config (must come before shadcn — needs Tailwind plugin)
    await runStep(4, 'Configuring Vite with all plugins', async () => {
        await setupVite(projectDir);
    });
    // Step 5: Setup Tailwind (must come before shadcn — needs index.css)
    await runStep(5, 'Setting up Tailwind CSS v4', async () => {
        await setupTailwind(projectDir);
    });
    // Step 6: Setup shadcn/ui (requires TS aliases, Vite config, Tailwind)
    await runStep(6, 'Setting up shadcn/ui', async () => {
        await setupShadcn(projectDir);
    });
    // Step 7: Create folder structure
    await runStep(7, 'Creating folder structure', async () => {
        await createStructure(projectDir);
    });
    // Step 8: Setup ESLint
    await runStep(8, 'Configuring ESLint (strict)', async () => {
        await setupEslint(projectDir);
    });
    // Step 9: Setup Prettier
    await runStep(9, 'Configuring Prettier', async () => {
        await setupPrettier(projectDir);
    });
    // Step 10: Setup Husky + lint-staged
    await runStep(10, 'Setting up Husky + lint-staged', async () => {
        await setupHusky(projectDir);
    });
    // Step 11: Setup AI rules
    await runStep(11, 'Creating AI rules (.cursor/rules + CLAUDE.md)', async () => {
        await setupAiRules(projectDir, projectName, apiType);
    });
    // Step 12: Setup theme
    await runStep(12, 'Setting up light/dark theme', async () => {
        await setupTheme(projectDir);
    });
    // Step 13: Setup i18n
    await runStep(13, 'Setting up i18n', async () => {
        await setupI18n(projectDir, projectName);
    });
    // Step 14: Setup Playwright
    await runStep(14, 'Setting up Playwright E2E', async () => {
        await setupPlaywright(projectDir);
    });
    // Step 15: Setup date utilities
    await runStep(15, 'Setting up date utilities (dayjs)', async () => {
        await setupDateUtils(projectDir);
    });
    // Step 16: Setup API generator
    const apiStepDescription = apiType === 'none'
        ? 'Skipping API generator setup (configure later)'
        : apiType === 'firebase'
            ? 'Setting up Firebase (Zod codegen)'
            : `Setting up API generator (${apiType})`;
    await runStep(16, apiStepDescription, async () => {
        await setupApiGenerator(projectDir, apiType);
    });
    // Step 17: Setup Sentry
    await runStep(17, 'Setting up Sentry error tracking', async () => {
        await setupSentry(projectDir, sentryDsn, apiType);
    });
    // Step 18: Setup console overrides
    await runStep(18, 'Setting up production console overrides', async () => {
        await setupConsoleOverrides(projectDir);
    });
    // Step 19: Create base files
    await runStep(19, 'Creating base application files', async () => {
        await createBaseFiles(projectDir, projectName);
    });
    // Final: git init and commit
    const finalSpinner = ora('Creating initial git commit').start();
    try {
        await exec('git', ['add', '-A'], { cwd: projectDir });
        await exec('git', ['commit', '-m', 'Initial scaffold via react-cli'], { cwd: projectDir });
        finalSpinner.succeed('Created initial git commit');
    }
    catch {
        finalSpinner.warn('Git commit skipped (may need manual setup)');
    }
    console.log('');
    logger.success(`Project "${projectName}" created successfully!`);
    console.log('');
    logger.info('Next steps:');
    console.log(`  cd ${projectName}`);
    console.log('  yarn dev');
    console.log('');
}
//# sourceMappingURL=init.js.map