import path from 'path';
import fs from 'fs-extra';
const DIRECTORIES = [
    'src/components/ui',
    'src/e2e',
    'src/hooks',
    'src/generated',
    'src/layouts',
    'src/lib',
    'src/modules/sentry',
    'src/pages/home',
    'src/providers',
    'src/routes',
    'src/shared/constants',
    'src/shared/i18n/locales',
    'src/shared/stores',
    'src/shared/types',
    'src/shared/utils',
    'src/test',
];
export async function createStructure(projectDir) {
    for (const dir of DIRECTORIES) {
        await fs.ensureDir(path.join(projectDir, dir));
    }
}
//# sourceMappingURL=create-structure.js.map