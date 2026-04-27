import { readdir, mkdir, writeFile, rm, copyFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { TCallableDef } from '../schemas/define-callable';

const ROOT = resolve(process.cwd());
const SCHEMAS_DIR = join(ROOT, 'schemas');
const HOOKS_OUT = join(ROOT, 'src/generated/firebase/hooks');
const FUNCTIONS_OUT = join(ROOT, 'functions/src/generated');
const FUNCTIONS_SCHEMAS_OUT = join(FUNCTIONS_OUT, 'schemas');

const camelToKebab = (s: string): string =>
  s.replace(/[A-Z]/g, (m, i: number) => (i === 0 ? m.toLowerCase() : '-' + m.toLowerCase()));

const camelToPascal = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

type TLoadedCallable = {
  schemaFile: string;
  schemaModuleSpecifier: string;
  def: TCallableDef;
};

const loadCallables = async (): Promise<TLoadedCallable[]> => {
  const entries = await readdir(SCHEMAS_DIR);
  const callableFiles = entries.filter((f) => f.endsWith('.callable.ts'));

  const loaded: TLoadedCallable[] = [];
  for (const file of callableFiles) {
    const absPath = join(SCHEMAS_DIR, file);
    const mod = (await import(pathToFileURL(absPath).href)) as { default?: TCallableDef };
    if (!mod.default || typeof mod.default !== 'object' || !('name' in mod.default)) {
      console.warn(`[generate-firebase] Skipping ${file}: no default export of TCallableDef`);
      continue;
    }
    loaded.push({
      schemaFile: file,
      schemaModuleSpecifier: file.replace(/\.ts$/, ''),
      def: mod.default,
    });
  }
  return loaded;
};

const banner = (sourceFile: string): string =>
  `// AUTO-GENERATED — do not edit. Source: schemas/${sourceFile}\n// Run \`yarn generate:firebase\` to regenerate.\n`;

const renderHook = (c: TLoadedCallable): string => {
  const { def, schemaFile, schemaModuleSpecifier } = c;
  const pascal = camelToPascal(def.name);
  const isQuery = def.kind === 'query';

  if (isQuery) {
    return `${banner(schemaFile)}
import { useQuery, type UseQueryOptions } from '@tanstack/react-query';
import type { z } from 'zod';
import { callable } from '@/modules/firebase';
import schema from '@schemas/${schemaModuleSpecifier}';

type TInput = z.infer<typeof schema.input>;
type TOutput = z.infer<typeof schema.output>;

const call${pascal} = callable<TInput, TOutput>('${def.name}');

export const use${pascal} = (
  input: TInput,
  options?: Omit<UseQueryOptions<TOutput, Error>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<TOutput, Error>({
    queryKey: ['${def.name}', input] as const,
    queryFn: async () => {
      const validated = schema.input.parse(input);
      const result = await call${pascal}(validated);
      return schema.output.parse(result);
    },
    ...options,
  });
};
`;
  }

  return `${banner(schemaFile)}
import { useMutation, type UseMutationOptions } from '@tanstack/react-query';
import type { z } from 'zod';
import { callable } from '@/modules/firebase';
import schema from '@schemas/${schemaModuleSpecifier}';

type TInput = z.infer<typeof schema.input>;
type TOutput = z.infer<typeof schema.output>;

const call${pascal} = callable<TInput, TOutput>('${def.name}');

export const use${pascal} = (
  options?: Omit<UseMutationOptions<TOutput, Error, TInput>, 'mutationFn'>,
) => {
  return useMutation<TOutput, Error, TInput>({
    mutationFn: async (input) => {
      const validated = schema.input.parse(input);
      const result = await call${pascal}(validated);
      return schema.output.parse(result);
    },
    ...options,
  });
};
`;
};

const renderHooksBarrel = (callables: TLoadedCallable[]): string => {
  const lines = callables.map((c) => `export { use${camelToPascal(c.def.name)} } from './use-${camelToKebab(c.def.name)}';`);
  return `// AUTO-GENERATED — do not edit. Run \`yarn generate:firebase\` to regenerate.\n${lines.join('\n')}\n`;
};

const renderWrappers = (callables: TLoadedCallable[]): string => {
  const header = `// AUTO-GENERATED — do not edit. Run \`yarn generate:firebase\` to regenerate.
import { onCall, HttpsError, type CallableRequest } from 'firebase-functions/v2/https';
import type { z } from 'zod';
`;

  // wrappers.ts and schema copies both live under functions/src/generated/.
  // Backend uses copied schemas (`./schemas/*`) so Node resolves relative paths at runtime
  // without needing a path-alias rewriter (Cloud Functions runs the compiled JS as-is).
  const schemaImportBase = './schemas';

  const blocks = callables.map((c) => {
    const { def, schemaModuleSpecifier } = c;
    const pascal = camelToPascal(def.name);
    return `
import ${def.name}Schema from '${schemaImportBase}/${schemaModuleSpecifier}';

export type T${pascal}Input = z.infer<typeof ${def.name}Schema.input>;
export type T${pascal}Output = z.infer<typeof ${def.name}Schema.output>;
export type T${pascal}Handler = (
  input: T${pascal}Input,
  request: CallableRequest<T${pascal}Input>,
) => Promise<T${pascal}Output>;

export const createCallable${pascal} = (handler: T${pascal}Handler) =>
  onCall<T${pascal}Input, Promise<T${pascal}Output>>(async (request) => {
    const parsed = ${def.name}Schema.input.safeParse(request.data);
    if (!parsed.success) {
      throw new HttpsError('invalid-argument', 'Invalid input', parsed.error.flatten());
    }
    const result = await handler(parsed.data, request);
    return ${def.name}Schema.output.parse(result);
  });
`;
  });

  return header + blocks.join('\n');
};

const renderWrappersBarrel = (callables: TLoadedCallable[]): string => {
  const lines = callables.map((c) => {
    const pascal = camelToPascal(c.def.name);
    return `export { createCallable${pascal}, type T${pascal}Input, type T${pascal}Output, type T${pascal}Handler } from './wrappers';`;
  });
  return `// AUTO-GENERATED — do not edit. Run \`yarn generate:firebase\` to regenerate.\n${lines.join('\n')}\n`;
};

const main = async (): Promise<void> => {
  const callables = await loadCallables();
  if (callables.length === 0) {
    console.log('[generate-firebase] No *.callable.ts schemas found in schemas/. Nothing to generate.');
    return;
  }

  await rm(HOOKS_OUT, { recursive: true, force: true });
  await rm(FUNCTIONS_OUT, { recursive: true, force: true });
  await mkdir(HOOKS_OUT, { recursive: true });
  await mkdir(FUNCTIONS_OUT, { recursive: true });
  await mkdir(FUNCTIONS_SCHEMAS_OUT, { recursive: true });

  // Copy schemas into the functions tree so backend wrappers can import them via
  // a relative path that resolves after `tsc` (Cloud Functions has no path-alias rewriter).
  await copyFile(
    join(SCHEMAS_DIR, 'define-callable.ts'),
    join(FUNCTIONS_SCHEMAS_OUT, 'define-callable.ts'),
  );
  for (const c of callables) {
    await copyFile(
      join(SCHEMAS_DIR, c.schemaFile),
      join(FUNCTIONS_SCHEMAS_OUT, c.schemaFile),
    );
  }

  for (const c of callables) {
    const fileName = `use-${camelToKebab(c.def.name)}.ts`;
    await writeFile(join(HOOKS_OUT, fileName), renderHook(c));
  }
  await writeFile(join(HOOKS_OUT, 'index.ts'), renderHooksBarrel(callables));

  await writeFile(join(FUNCTIONS_OUT, 'wrappers.ts'), renderWrappers(callables));
  await writeFile(join(FUNCTIONS_OUT, 'index.ts'), renderWrappersBarrel(callables));

  console.log(
    `[generate-firebase] Generated ${callables.length} callable(s): ${callables.map((c) => c.def.name).join(', ')}`,
  );
};

main().catch((err: unknown) => {
  console.error('[generate-firebase] Failed:', err);
  process.exit(1);
});
