import path from 'path';
import fs from 'fs-extra';
import { CONFIG_TEMPLATES_DIR, SRC_TEMPLATES_DIR } from '../utils/paths.js';
import type { TApiType } from './install-deps.js';

export async function setupApiGenerator(
  projectDir: string,
  apiType: TApiType,
): Promise<void> {
  const pkgPath = path.join(projectDir, 'package.json');
  const pkg = await fs.readJson(pkgPath);

  switch (apiType) {
    case 'rest': {
      await fs.copy(
        path.join(CONFIG_TEMPLATES_DIR, 'orval.config.ts'),
        path.join(projectDir, 'orval.config.ts'),
      );
      await fs.copy(
        path.join(SRC_TEMPLATES_DIR, 'shared/utils/api-instance.ts'),
        path.join(projectDir, 'src/shared/utils/api-instance.ts'),
      );
      await fs.ensureDir(path.join(projectDir, 'api'));
      await fs.copy(
        path.join(CONFIG_TEMPLATES_DIR, 'api/openapi.yaml'),
        path.join(projectDir, 'api/openapi.yaml'),
      );
      pkg.scripts = {
        ...pkg.scripts,
        'generate:api': 'orval && prettier --write src/generated/api',
        'generate:clean': 'rm -rf src/generated/api',
      };
      break;
    }
    case 'graphql': {
      await fs.copy(
        path.join(CONFIG_TEMPLATES_DIR, 'codegen.ts'),
        path.join(projectDir, 'codegen.ts'),
      );
      await fs.ensureDir(path.join(projectDir, 'api'));
      await fs.copy(
        path.join(CONFIG_TEMPLATES_DIR, 'api/schema.graphql'),
        path.join(projectDir, 'api/schema.graphql'),
      );
      pkg.scripts = {
        ...pkg.scripts,
        'generate:api': 'graphql-codegen && prettier --write src/generated/graphql',
        'generate:clean': 'rm -rf src/generated/graphql',
      };
      break;
    }
    case 'protobuf': {
      await fs.copy(
        path.join(CONFIG_TEMPLATES_DIR, 'buf.gen.yaml'),
        path.join(projectDir, 'buf.gen.yaml'),
      );
      await fs.copy(
        path.join(CONFIG_TEMPLATES_DIR, 'buf.yaml'),
        path.join(projectDir, 'buf.yaml'),
      );
      await fs.ensureDir(path.join(projectDir, 'proto/example/v1'));
      await fs.copy(
        path.join(CONFIG_TEMPLATES_DIR, 'proto/example/v1/example.proto'),
        path.join(projectDir, 'proto/example/v1/example.proto'),
      );
      pkg.scripts = {
        ...pkg.scripts,
        'generate:api': 'buf generate && prettier --write src/generated/proto',
        'generate:clean': 'rm -rf src/generated/proto',
      };
      break;
    }
  }

  // Prepend generate:api to the build script
  pkg.scripts.build = `yarn generate:api && ${pkg.scripts.build}`;

  await fs.writeJson(pkgPath, pkg, { spaces: 2 });

  // Add src/generated to .gitignore
  const gitignorePath = path.join(projectDir, '.gitignore');
  const gitignore = await fs.readFile(gitignorePath, 'utf-8');
  if (!gitignore.includes('src/generated')) {
    await fs.appendFile(gitignorePath, '\n# Auto-generated API code\nsrc/generated\n');
  }
}
