import path from 'path';
import fs from 'fs-extra';
import { CONFIG_TEMPLATES_DIR } from '../utils/paths.js';
export async function setupPrettier(projectDir) {
    await fs.copy(path.join(CONFIG_TEMPLATES_DIR, '.prettierrc'), path.join(projectDir, '.prettierrc'));
}
//# sourceMappingURL=setup-prettier.js.map