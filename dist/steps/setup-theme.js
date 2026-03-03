import path from 'path';
import fs from 'fs-extra';
import { SRC_TEMPLATES_DIR } from '../utils/paths.js';
export async function setupTheme(projectDir) {
    await fs.copy(path.join(SRC_TEMPLATES_DIR, 'components/theme-toggle.tsx'), path.join(projectDir, 'src/components/theme-toggle.tsx'));
    await fs.copy(path.join(SRC_TEMPLATES_DIR, 'providers/theme-provider.tsx'), path.join(projectDir, 'src/providers/theme-provider.tsx'));
}
//# sourceMappingURL=setup-theme.js.map