import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { atlasStylesFromAtlas } from './build/atlasStyles.mts';

const atlasSource = fileURLToPath(new URL('./atlas/src', import.meta.url));

export default defineConfig({
  plugins: [atlasStylesFromAtlas(atlasSource)],
  resolve: {
    alias: {
      src: atlasSource,
      obsidian: fileURLToPath(new URL('./tests/mocks/obsidian.ts', import.meta.url)),
    },
  },
  test: {
    // A test that needs a DOM says so on its first line: `// @vitest-environment jsdom`.
    environment: 'node',
    include: ['tests/**/*.test.{ts,tsx}'],
    // Obsidian's additions to the DOM (`createDiv`, `addClass`, …) and Atlas' host for it, as Obsidian gives them.
    setupFiles: ['./tests/setup/obsidianDom.ts', './tests/setup/domHost.ts'],
  },
});
