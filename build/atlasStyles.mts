import path from 'node:path';
import type { Plugin } from 'vite';

const ATLAS_STYLES = '\0atlas-styles';

/**
 * The Atlas parts under `atlas/` bring no stylesheets: Atlas' own carries them, and an older copy here would override
 * a newer Atlas.
 */
export function atlasStylesFromAtlas(atlasSource: string): Plugin {
  const prefix = atlasSource + path.sep;
  return {
    name: 'atlas-yassify-atlas-styles',
    enforce: 'pre',
    resolveId(source, importer) {
      if (importer?.startsWith(prefix) && /\.s?css$/.test(source)) return ATLAS_STYLES;
      return null;
    },
    load: (id) => (id === ATLAS_STYLES ? '' : null),
  };
}
