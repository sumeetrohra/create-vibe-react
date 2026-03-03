import path from 'path';
import fs from 'fs-extra';
export async function setupTypescript(projectDir) {
    const tsconfig = {
        compilerOptions: {
            target: 'ES2020',
            useDefineForClassFields: true,
            lib: ['ES2020', 'DOM', 'DOM.Iterable'],
            module: 'ESNext',
            skipLibCheck: true,
            moduleResolution: 'bundler',
            allowImportingTsExtensions: true,
            isolatedModules: true,
            moduleDetection: 'force',
            noEmit: true,
            jsx: 'react-jsx',
            strict: true,
            noUnusedLocals: true,
            noUnusedParameters: true,
            noFallthroughCasesInSwitch: true,
            noUncheckedIndexedAccess: true,
            types: ['vite/client'],
            baseUrl: '.',
            paths: {
                '@/*': ['./src/*'],
            },
        },
        include: ['src'],
    };
    const tsconfigNode = {
        compilerOptions: {
            target: 'ES2022',
            lib: ['ES2023'],
            module: 'ESNext',
            skipLibCheck: true,
            moduleResolution: 'bundler',
            allowImportingTsExtensions: true,
            isolatedModules: true,
            moduleDetection: 'force',
            noEmit: true,
            strict: true,
            noUnusedLocals: true,
            noUnusedParameters: true,
            noFallthroughCasesInSwitch: true,
        },
        include: ['vite.config.ts', 'vitest.config.ts', 'playwright.config.ts'],
    };
    await fs.writeFile(path.join(projectDir, 'tsconfig.json'), JSON.stringify({
        compilerOptions: {
            baseUrl: '.',
            paths: {
                '@/*': ['./src/*'],
            },
        },
        files: [],
        references: [
            { path: './tsconfig.app.json' },
            { path: './tsconfig.node.json' },
        ],
    }, null, 2) + '\n');
    await fs.writeFile(path.join(projectDir, 'tsconfig.app.json'), JSON.stringify(tsconfig, null, 2) + '\n');
    await fs.writeFile(path.join(projectDir, 'tsconfig.node.json'), JSON.stringify(tsconfigNode, null, 2) + '\n');
}
//# sourceMappingURL=setup-typescript.js.map