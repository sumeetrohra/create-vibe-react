import { defineConfig } from 'orval';

export default defineConfig({
  api: {
    input: {
      target: './api/openapi.yaml',
    },
    output: {
      mode: 'tags-split',
      target: './src/generated/api',
      schemas: './src/generated/api/models',
      client: 'react-query',
      override: {
        mutator: {
          path: './src/shared/utils/api-instance.ts',
          name: 'customInstance',
        },
        query: {
          useQuery: true,
          useMutation: true,
        },
      },
    },
  },
});
