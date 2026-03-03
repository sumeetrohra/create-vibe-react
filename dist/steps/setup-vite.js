import path from 'path';
import fs from 'fs-extra';
export async function setupVite(projectDir) {
    const viteConfig = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import svgr from '@svgr/rollup';
import path from 'path';

export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: ['babel-plugin-react-compiler'],
      },
    }),
    tailwindcss(),
    svgr(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  css: {
    devSourcemap: true,
  },
  build: {
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'router-vendor': ['react-router-dom'],
          'query-vendor': [
            '@tanstack/react-query',
            '@tanstack/react-query-devtools',
          ],
          'ui-vendor': ['lucide-react', 'clsx', 'tailwind-merge'],
          'monitoring-vendor': ['@sentry/react'],
        },
      },
    },
  },
});
`;
    await fs.writeFile(path.join(projectDir, 'vite.config.ts'), viteConfig);
}
//# sourceMappingURL=setup-vite.js.map