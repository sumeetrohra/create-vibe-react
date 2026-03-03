import path from 'path';
import fs from 'fs-extra';
import { exec } from '../utils/exec.js';
export async function setupHusky(projectDir) {
    // Initialize git first (needed for husky)
    await exec('git', ['init'], { cwd: projectDir });
    // Initialize husky
    await exec('npx', ['husky', 'init'], { cwd: projectDir });
    // Write pre-commit hook (husky v10+ format — no shebang needed)
    const preCommitHook = `npx tsc --noEmit
npx lint-staged
`;
    await fs.writeFile(path.join(projectDir, '.husky/pre-commit'), preCommitHook);
    await fs.chmod(path.join(projectDir, '.husky/pre-commit'), '755');
    // Add lint-staged config to package.json
    const pkgPath = path.join(projectDir, 'package.json');
    const pkg = await fs.readJson(pkgPath);
    pkg['lint-staged'] = {
        '*.{ts,tsx}': ['eslint --fix', 'prettier --write'],
        '*.{json,css,md}': ['prettier --write'],
    };
    await fs.writeJson(pkgPath, pkg, { spaces: 2 });
}
//# sourceMappingURL=setup-husky.js.map