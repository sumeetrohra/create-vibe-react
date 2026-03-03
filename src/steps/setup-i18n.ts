import path from 'path';
import fs from 'fs-extra';
import { SRC_TEMPLATES_DIR } from '../utils/paths.js';

export async function setupI18n(
  projectDir: string,
  projectName: string,
): Promise<void> {
  await fs.copy(
    path.join(SRC_TEMPLATES_DIR, 'shared/i18n/index.ts'),
    path.join(projectDir, 'src/shared/i18n/index.ts'),
  );

  const enJson = await fs.readFile(
    path.join(SRC_TEMPLATES_DIR, 'shared/i18n/locales/en.json'),
    'utf-8',
  );
  const customized = enJson.replace(/\{\{PROJECT_NAME\}\}/g, projectName);
  await fs.writeFile(
    path.join(projectDir, 'src/shared/i18n/locales/en.json'),
    customized,
  );
}
