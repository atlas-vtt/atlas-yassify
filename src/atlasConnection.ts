import type { App } from 'obsidian';
import type { ApiVersion, AtlasApi } from 'src/app/api/apiTypes';
import { isRecord } from 'src/app/utils/guards';

export const ATLAS_PLUGIN_ID = 'atlas-vtt';
export const API_READY_EVENT = 'atlas-vtt:api-ready';
export const API_UNLOAD_EVENT = 'atlas-vtt:api-unload';
/** The oldest API with what this plugin calls. Later ones only add to it, up to the end of major 1. */
export const OLDEST_API: ApiVersion = Object.freeze({ major: 0, minor: 1 });
const LAST_MAJOR = 1;

const isVersionPart = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

function versionFits(version: unknown): boolean {
  if (!isRecord(version)) return false;
  const { major, minor } = version;
  if (!isVersionPart(major) || !isVersionPart(minor)) return false;
  return major === OLDEST_API.major ? minor >= OLDEST_API.minor : major > OLDEST_API.major && major <= LAST_MAJOR;
}

/** `value` as Atlas' API when it has what this plugin calls; `'mismatch'` when it has not; `null` for none. */
export function readAtlasApi(value: unknown): AtlasApi | 'mismatch' | null {
  if (!isRecord(value)) return null;
  const { appearance, tokens } = value;
  // From API 0.4 on `currentApi` says what Atlas offers; `apiVersion` stays at 0.3 for plugins that take that alone.
  const fits = versionFits(value.currentApi ?? value.apiVersion) && isRecord(appearance) && typeof appearance.addSetting === 'function'
    && isRecord(tokens) && typeof tokens.addOverlay === 'function';
  return fits ? (value as unknown as AtlasApi) : 'mismatch';
}

/** The API on Atlas' plugin, read from Obsidian's undocumented registry through guards. */
export function atlasApiOf(app: App): unknown {
  const registry: unknown = Reflect.get(app, 'plugins');
  const plugins = isRecord(registry) ? registry.plugins : undefined;
  const atlas = isRecord(plugins) ? plugins[ATLAS_PLUGIN_ID] : undefined;
  return isRecord(atlas) ? atlas.api : undefined;
}
