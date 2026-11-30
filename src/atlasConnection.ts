import type { App } from 'obsidian';
import type { ApiVersion, AtlasApi } from 'src/app/api/apiTypes';
import { isRecord } from 'src/app/utils/guards';

export const ATLAS_PLUGIN_ID = 'atlas-vtt';
export const API_READY_EVENT = 'atlas-vtt:api-ready';
export const API_UNLOAD_EVENT = 'atlas-vtt:api-unload';
/** The API this build was written against: during 0.x one exact minor. */
export const REQUIRED_API: ApiVersion = Object.freeze({ major: 0, minor: 1 });

/** `value` as Atlas' API when it is the version this plugin needs; `'mismatch'` for another version; `null` for none. */
export function readAtlasApi(value: unknown): AtlasApi | 'mismatch' | null {
  if (!isRecord(value)) return null;
  const version = value.apiVersion;
  if (!isRecord(version) || version.major !== REQUIRED_API.major || version.minor !== REQUIRED_API.minor) return 'mismatch';
  return isRecord(value.appearance) && isRecord(value.tokens) ? (value as unknown as AtlasApi) : 'mismatch';
}

/** The API on Atlas' plugin, read from Obsidian's undocumented registry through guards. */
export function atlasApiOf(app: App): unknown {
  const registry: unknown = Reflect.get(app, 'plugins');
  const plugins = isRecord(registry) ? registry.plugins : undefined;
  const atlas = isRecord(plugins) ? plugins[ATLAS_PLUGIN_ID] : undefined;
  return isRecord(atlas) ? atlas.api : undefined;
}
