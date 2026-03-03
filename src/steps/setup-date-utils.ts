import path from 'path';
import fs from 'fs-extra';
import { SRC_TEMPLATES_DIR } from '../utils/paths.js';

export async function setupDateUtils(projectDir: string): Promise<void> {
  await fs.copy(
    path.join(SRC_TEMPLATES_DIR, 'shared/utils/datetime-utils.ts'),
    path.join(projectDir, 'src/shared/utils/datetime-utils.ts'),
  );
}
