import path from 'path';
import fs from 'fs-extra';
import { SRC_TEMPLATES_DIR } from '../utils/paths.js';

export async function setupConsoleOverrides(
  projectDir: string,
): Promise<void> {
  await fs.copy(
    path.join(SRC_TEMPLATES_DIR, 'shared/utils/console-overrides.ts'),
    path.join(projectDir, 'src/shared/utils/console-overrides.ts'),
  );
}
