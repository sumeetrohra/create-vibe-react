import path from 'path';
import fs from 'fs-extra';
import { CONFIG_TEMPLATES_DIR, SRC_TEMPLATES_DIR, SCHEMAS_TEMPLATES_DIR, SCRIPTS_TEMPLATES_DIR, FUNCTIONS_TEMPLATES_DIR, } from '../utils/paths.js';
export async function setupApiGenerator(projectDir, apiType) {
    if (apiType === 'none') {
        return;
    }
    const pkgPath = path.join(projectDir, 'package.json');
    const pkg = await fs.readJson(pkgPath);
    switch (apiType) {
        case 'rest': {
            await fs.copy(path.join(CONFIG_TEMPLATES_DIR, 'orval.config.ts'), path.join(projectDir, 'orval.config.ts'));
            await fs.copy(path.join(SRC_TEMPLATES_DIR, 'shared/utils/api-instance.ts'), path.join(projectDir, 'src/shared/utils/api-instance.ts'));
            await fs.ensureDir(path.join(projectDir, 'api'));
            await fs.copy(path.join(CONFIG_TEMPLATES_DIR, 'api/openapi.yaml'), path.join(projectDir, 'api/openapi.yaml'));
            pkg.scripts = {
                ...pkg.scripts,
                'generate:api': 'orval && prettier --write src/generated/api',
                'generate:clean': 'rm -rf src/generated/api',
            };
            break;
        }
        case 'graphql': {
            await fs.copy(path.join(CONFIG_TEMPLATES_DIR, 'codegen.ts'), path.join(projectDir, 'codegen.ts'));
            await fs.ensureDir(path.join(projectDir, 'api'));
            await fs.copy(path.join(CONFIG_TEMPLATES_DIR, 'api/schema.graphql'), path.join(projectDir, 'api/schema.graphql'));
            pkg.scripts = {
                ...pkg.scripts,
                'generate:api': 'graphql-codegen && prettier --write src/generated/graphql',
                'generate:clean': 'rm -rf src/generated/graphql',
            };
            break;
        }
        case 'protobuf': {
            await fs.copy(path.join(CONFIG_TEMPLATES_DIR, 'buf.gen.yaml'), path.join(projectDir, 'buf.gen.yaml'));
            await fs.copy(path.join(CONFIG_TEMPLATES_DIR, 'buf.yaml'), path.join(projectDir, 'buf.yaml'));
            await fs.ensureDir(path.join(projectDir, 'proto/example/v1'));
            await fs.copy(path.join(CONFIG_TEMPLATES_DIR, 'proto/example/v1/example.proto'), path.join(projectDir, 'proto/example/v1/example.proto'));
            pkg.scripts = {
                ...pkg.scripts,
                'generate:api': 'buf generate && prettier --write src/generated/proto',
                'generate:clean': 'rm -rf src/generated/proto',
            };
            break;
        }
        case 'firebase': {
            await fs.copy(path.join(CONFIG_TEMPLATES_DIR, 'firebase/firebase.json'), path.join(projectDir, 'firebase.json'));
            await fs.copy(path.join(CONFIG_TEMPLATES_DIR, 'firebase/.firebaserc.example'), path.join(projectDir, '.firebaserc'));
            await fs.copy(SCHEMAS_TEMPLATES_DIR, path.join(projectDir, 'schemas'));
            await fs.copy(path.join(SCRIPTS_TEMPLATES_DIR, 'generate-firebase.ts'), path.join(projectDir, 'scripts/generate-firebase.ts'));
            await fs.copy(path.join(SRC_TEMPLATES_DIR, 'modules/firebase'), path.join(projectDir, 'src/modules/firebase'));
            await fs.copy(FUNCTIONS_TEMPLATES_DIR, path.join(projectDir, 'functions'));
            pkg.scripts = {
                ...pkg.scripts,
                'generate:firebase': 'tsx scripts/generate-firebase.ts && prettier --write "src/generated/firebase/**/*.ts" "functions/src/generated/**/*.ts"',
                'generate:clean': 'rm -rf src/generated/firebase functions/src/generated',
            };
            await patchTsconfigForSchemas(projectDir);
            await patchViteConfigForSchemas(projectDir);
            break;
        }
    }
    await fs.writeJson(pkgPath, pkg, { spaces: 2 });
    // Add generated paths to .gitignore
    const gitignorePath = path.join(projectDir, '.gitignore');
    const gitignore = await fs.readFile(gitignorePath, 'utf-8');
    if (apiType === 'firebase') {
        if (!gitignore.includes('src/generated/firebase')) {
            await fs.appendFile(gitignorePath, '\n# Auto-generated Firebase code\nsrc/generated/firebase\nfunctions/src/generated\nfunctions/lib\nfunctions/node_modules\n');
        }
    }
    else if (!gitignore.includes('src/generated')) {
        await fs.appendFile(gitignorePath, '\n# Auto-generated API code\nsrc/generated\n');
    }
}
async function patchTsconfigForSchemas(projectDir) {
    for (const file of ['tsconfig.json', 'tsconfig.app.json']) {
        const filePath = path.join(projectDir, file);
        if (!(await fs.pathExists(filePath)))
            continue;
        const tsconfig = await fs.readJson(filePath);
        tsconfig.compilerOptions = tsconfig.compilerOptions ?? {};
        tsconfig.compilerOptions.paths = {
            ...(tsconfig.compilerOptions.paths ?? {}),
            '@schemas/*': ['./schemas/*'],
        };
        if (file === 'tsconfig.app.json') {
            const include = Array.isArray(tsconfig.include) ? tsconfig.include : [];
            if (!include.includes('schemas')) {
                tsconfig.include = [...include, 'schemas'];
            }
        }
        await fs.writeFile(filePath, JSON.stringify(tsconfig, null, 2) + '\n');
    }
}
async function patchViteConfigForSchemas(projectDir) {
    const viteConfigPath = path.join(projectDir, 'vite.config.ts');
    if (!(await fs.pathExists(viteConfigPath)))
        return;
    const original = await fs.readFile(viteConfigPath, 'utf-8');
    if (original.includes("'@schemas'"))
        return;
    const patched = original.replace(/alias: \{\s*'@': path\.resolve\(__dirname, '\.\/src'\),\s*\}/, `alias: {
      '@': path.resolve(__dirname, './src'),
      '@schemas': path.resolve(__dirname, './schemas'),
    }`);
    await fs.writeFile(viteConfigPath, patched);
}
//# sourceMappingURL=setup-api-generator.js.map