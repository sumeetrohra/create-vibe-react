import path from 'path';
import fs from 'fs-extra';
import { CONFIG_TEMPLATES_DIR, SRC_TEMPLATES_DIR } from '../utils/paths.js';
import { exec } from '../utils/exec.js';
export async function setupPlaywright(projectDir) {
    await fs.copy(path.join(CONFIG_TEMPLATES_DIR, 'playwright.config.ts'), path.join(projectDir, 'playwright.config.ts'));
    await fs.copy(path.join(SRC_TEMPLATES_DIR, 'e2e/home.e2e.ts'), path.join(projectDir, 'src/e2e/home.e2e.ts'));
    const pkgPath = path.join(projectDir, 'package.json');
    const pkg = await fs.readJson(pkgPath);
    pkg.scripts = {
        ...pkg.scripts,
        e2e: 'playwright test',
        'e2e:ui': 'playwright test --ui',
        'e2e:debug': 'playwright test --debug',
    };
    await fs.writeJson(pkgPath, pkg, { spaces: 2 });
    await exec('npx', ['playwright', 'install'], { cwd: projectDir });
}
//# sourceMappingURL=setup-playwright.js.map