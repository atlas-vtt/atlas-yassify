import { defineConfig, globalIgnores } from 'eslint/config';
import obsidianmd from 'eslint-plugin-obsidianmd';

// Obsidian's community directory scores the plugin with `recommended`; nothing here loosens it.
export default defineConfig([
  globalIgnores(['node_modules/', 'main.js', 'tests/', '*.mjs', '*.mts', 'build/', 'atlas/vite/']),
  ...obsidianmd.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      // "Atlas" is the product name.
      'obsidianmd/ui/sentence-case': ['warn', { ignoreWords: ['Atlas', 'Yassify'] }],
      '@typescript-eslint/ban-ts-comment': ['error', { 'ts-ignore': true, 'ts-nocheck': true, 'ts-expect-error': true }],
    },
  },
]);
