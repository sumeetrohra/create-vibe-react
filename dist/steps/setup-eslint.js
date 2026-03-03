import path from 'path';
import fs from 'fs-extra';
import { CONFIG_TEMPLATES_DIR } from '../utils/paths.js';
export async function setupEslint(projectDir) {
    await fs.copy(path.join(CONFIG_TEMPLATES_DIR, 'eslint.config.js'), path.join(projectDir, 'eslint.config.js'));
}
//# sourceMappingURL=setup-eslint.js.map