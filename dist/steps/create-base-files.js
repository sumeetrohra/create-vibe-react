import path from 'path';
import fs from 'fs-extra';
import { SRC_TEMPLATES_DIR, CONFIG_TEMPLATES_DIR } from '../utils/paths.js';
const SOURCE_FILES = [
    'main.tsx',
    'App.tsx',
    'providers/query-provider.tsx',
    'routes/index.tsx',
    'layouts/RootLayout.tsx',
    'pages/home/HomePage.tsx',
    'shared/utils/env.ts',
    'shared/stores/example.store.ts',
    'hooks/use-example.ts',
    'test/setup.ts',
];
const CONFIG_FILES = [
    { src: '.editorconfig', dest: '.editorconfig' },
    { src: 'vitest.config.ts', dest: 'vitest.config.ts' },
    { src: 'svg.d.ts', dest: 'src/svg.d.ts' },
];
export async function createBaseFiles(projectDir, _projectName) {
    // Copy source template files
    for (const file of SOURCE_FILES) {
        const src = path.join(SRC_TEMPLATES_DIR, file);
        const dest = path.join(projectDir, 'src', file);
        if (await fs.pathExists(src)) {
            await fs.ensureDir(path.dirname(dest));
            await fs.copy(src, dest);
        }
    }
    // Copy config files
    for (const { src, dest } of CONFIG_FILES) {
        const srcPath = path.join(CONFIG_TEMPLATES_DIR, src);
        const destPath = path.join(projectDir, dest);
        if (await fs.pathExists(srcPath)) {
            await fs.ensureDir(path.dirname(destPath));
            await fs.copy(srcPath, destPath);
        }
    }
    // Add scripts to package.json
    const pkgPath = path.join(projectDir, 'package.json');
    const pkg = await fs.readJson(pkgPath);
    const hasFirebaseGenerator = Boolean(pkg.scripts?.['generate:firebase']);
    const hasApiGenerator = Boolean(pkg.scripts?.['generate:api']);
    const generateCmd = hasFirebaseGenerator
        ? 'yarn generate:firebase'
        : hasApiGenerator
            ? 'yarn generate:api'
            : null;
    const buildCommand = generateCmd
        ? `${generateCmd} && tsc -b && vite build`
        : 'tsc -b && vite build';
    pkg.scripts = {
        ...pkg.scripts,
        dev: 'vite',
        build: buildCommand,
        preview: 'vite preview',
        lint: 'eslint .',
        'lint:fix': 'eslint . --fix',
        format: 'prettier --write .',
        'format:check': 'prettier --check .',
        typecheck: 'tsc --noEmit',
        test: 'vitest run',
        'test:watch': 'vitest',
        'test:coverage': 'vitest run --coverage',
    };
    await fs.writeJson(pkgPath, pkg, { spaces: 2 });
    // Remove default Vite files that we've replaced
    const filesToRemove = [
        'src/App.css',
        'src/assets/react.svg',
        'public/vite.svg',
    ];
    for (const file of filesToRemove) {
        const filePath = path.join(projectDir, file);
        if (await fs.pathExists(filePath)) {
            await fs.remove(filePath);
        }
    }
}
//# sourceMappingURL=create-base-files.js.map