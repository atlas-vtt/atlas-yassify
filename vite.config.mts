import react from '@vitejs/plugin-react';
import { builtinModules } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { desktopDependencies } from './atlas/vite/desktop-dependencies.mts';
import { atlasStylesFromAtlas } from './build/atlasStyles.mts';

const root = path.dirname(fileURLToPath(import.meta.url));
const atlasSource = path.join(root, 'atlas', 'src');
const isProduction = process.env.NODE_ENV === 'production';

export default defineConfig({
  root,
  plugins: [atlasStylesFromAtlas(atlasSource), desktopDependencies(), react()],
  // The Atlas parts import `src/…` from Atlas' repository root.
  resolve: { alias: { src: atlasSource } },
  define: { 'process.env.NODE_ENV': JSON.stringify(isProduction ? 'production' : 'development') },
  css: {
    preprocessorOptions: { scss: { loadPaths: [path.join(root, 'atlas', 'styles')] } },
  },
  build: {
    outDir: root,
    target: 'es2022',
    emptyOutDir: false,
    copyPublicDir: false,
    sourcemap: false,
    minify: isProduction,
    // Library mode inlines every picture as a data URL: the plugin works offline.
    lib: { entry: path.join(root, 'main.ts'), formats: ['cjs'], fileName: () => 'main.js' },
    rolldownOptions: {
      external: ['obsidian', 'electron', ...builtinModules],
      output: {
        banner: '/*! Atlas Yassify — Copyright (C) 2026 Fabian Urbanek\n * SPDX-License-Identifier: AGPL-3.0-only\n * Source code and licence: https://github.com/atlas-vtt/atlas-yassify\n * Third-party components retain their own licenses:\n * https://github.com/atlas-vtt/atlas-yassify/blob/main/THIRD_PARTY_NOTICES.md\n */',
        exports: 'default',
        codeSplitting: false,
        // Vite 8 drops legal comments from a minified bundle: keep the banner above and the licences of bundled code.
        comments: { legal: true },
        entryFileNames: 'main.js',
        assetFileNames: (asset) => (asset.names.some((name) => name.endsWith('.css')) ? 'styles.css' : '[name][extname]'),
      },
    },
  },
});
