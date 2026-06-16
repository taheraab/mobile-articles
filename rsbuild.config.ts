import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginSass } from '@rsbuild/plugin-sass';

export default defineConfig({
  plugins: [
    pluginReact(),
    pluginSass({
      // Allow `@use` to resolve bare package paths (e.g. the design-system's
      // scss tokens) from node_modules.
      sassLoaderOptions: {
        sassOptions: {
          loadPaths: ['node_modules'],
        },
      },
    }),
  ],
  html: {
    template: './src/index.html',
  },
  source: {
    entry: {
      index: './src/index.tsx',
    },
  },
});
