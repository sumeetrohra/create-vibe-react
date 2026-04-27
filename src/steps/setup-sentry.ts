import path from 'path';
import fs from 'fs-extra';
import { SRC_TEMPLATES_DIR, CONFIG_TEMPLATES_DIR } from '../utils/paths.js';
import type { TApiType } from './install-deps.js';

const FIREBASE_ENV_BLOCK = `\n# Firebase\nVITE_FIREBASE_API_KEY=\nVITE_FIREBASE_AUTH_DOMAIN=\nVITE_FIREBASE_PROJECT_ID=\nVITE_FIREBASE_STORAGE_BUCKET=\nVITE_FIREBASE_MESSAGING_SENDER_ID=\nVITE_FIREBASE_APP_ID=\nVITE_FIREBASE_REGION=us-central1\nVITE_FIREBASE_EMULATOR=false\n`;

export async function setupSentry(
  projectDir: string,
  sentryDsn: string,
  apiType: TApiType,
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

  const envLines = [
    `VITE_SENTRY_DSN=${sentryDsn}`,
    'VITE_API_BASE_URL=http://localhost:3000',
  ];
  if (apiType === 'firebase') {
    envLines.push(FIREBASE_ENV_BLOCK.trim());
  }
  await fs.writeFile(path.join(projectDir, '.env'), envLines.join('\n') + '\n');

  await fs.copy(
    path.join(CONFIG_TEMPLATES_DIR, '.env.example'),
    path.join(projectDir, '.env.example'),
  );
  if (apiType === 'firebase') {
    await fs.appendFile(path.join(projectDir, '.env.example'), FIREBASE_ENV_BLOCK);
  }
}
