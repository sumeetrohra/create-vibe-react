import { execWithOutput } from '../utils/exec.js';

export type TApiType = 'none' | 'rest' | 'graphql' | 'protobuf' | 'firebase';

const CORE_DEPS = [
  'react-router-dom',
  '@tanstack/react-query',
  '@tanstack/react-query-devtools',
  'zustand',
  'react-hook-form',
  '@hookform/resolvers',
  'zod',
  'lucide-react',
  'clsx',
  'tailwind-merge',
  'next-themes',
  'react-i18next',
  'i18next',
  'i18next-browser-languagedetector',
  'dayjs',
  '@sentry/react',
];

const API_DEPS: Record<TApiType, string[]> = {
  none: [],
  rest: ['orval'],
  graphql: [
    '@graphql-codegen/cli',
    '@graphql-codegen/typescript',
    '@graphql-codegen/typescript-operations',
    '@graphql-codegen/typescript-react-query',
    'graphql',
    'graphql-request',
  ],
  protobuf: [
    '@bufbuild/protobuf',
    '@bufbuild/buf',
    '@connectrpc/connect',
    '@connectrpc/connect-query',
    '@connectrpc/connect-web',
  ],
  firebase: ['firebase'],
};

const DEV_DEPS = [
  'tailwindcss',
  '@tailwindcss/vite',
  '@svgr/rollup',
  'babel-plugin-react-compiler',
  'eslint',
  '@eslint/js',
  'globals',
  'typescript-eslint',
  'eslint-plugin-react-hooks',
  'eslint-plugin-react-refresh',
  'eslint-config-prettier',
  'prettier',
  'husky',
  'lint-staged',
  'vitest',
  '@testing-library/react',
  '@testing-library/jest-dom',
  '@testing-library/user-event',
  'jsdom',
  '@playwright/test',
  'tsx',
];

export async function installDeps(
  projectDir: string,
  apiType: TApiType,
  onProgress?: (message: string) => void,
): Promise<void> {
  const allCoreDeps = [...CORE_DEPS, ...API_DEPS[apiType]];
  const apiDepsCount = API_DEPS[apiType].length;

  onProgress?.(
    `Installing app dependencies (${CORE_DEPS.length} core + ${apiDepsCount} API-specific)`,
  );
  await execWithOutput('yarn', ['add', ...allCoreDeps], { cwd: projectDir });

  onProgress?.(`Installing dev dependencies (${DEV_DEPS.length})`);
  await execWithOutput('yarn', ['add', '-D', ...DEV_DEPS], { cwd: projectDir });
}
