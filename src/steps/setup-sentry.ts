import path from 'path';
import fs from 'fs-extra';
import { SRC_TEMPLATES_DIR, CONFIG_TEMPLATES_DIR } from '../utils/paths.js';

export async function setupSentry(
  projectDir: string,
  sentryDsn: string,
): Promise<void> {
  await fs.copy(
    path.join(SRC_TEMPLATES_DIR, 'modules/sentry/index.ts'),
    path.join(projectDir, 'src/modules/sentry/index.ts'),
  );

  await fs.copy(
    path.join(SRC_TEMPLATES_DIR, 'shared/utils/errors.ts'),
    path.join(projectDir, 'src/shared/utils/errors.ts'),
  );

  await fs.copy(
    path.join(SRC_TEMPLATES_DIR, 'providers/sentry-provider.tsx'),
    path.join(projectDir, 'src/providers/sentry-provider.tsx'),
  );

  await fs.copy(
    path.join(SRC_TEMPLATES_DIR, 'components/error-boundary.tsx'),
    path.join(projectDir, 'src/components/error-boundary.tsx'),
  );

  const envContent = `VITE_SENTRY_DSN=${sentryDsn}\nVITE_API_BASE_URL=http://localhost:3000\n`;
  await fs.writeFile(path.join(projectDir, '.env'), envContent);

  await fs.copy(
    path.join(CONFIG_TEMPLATES_DIR, '.env.example'),
    path.join(projectDir, '.env.example'),
  );
}
