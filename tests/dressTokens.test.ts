import type { App } from 'obsidian';
import { expect, it, vi } from 'vitest';
import type { AtlasApi } from 'src/app/api/apiTypes';
import { readAtlasApi } from '../src/atlasConnection';
import { dressTokens } from '../src/dressTokens';
import { YassifySwitch } from '../src/yassifySwitch';

function yassifySwitch(stored: string | null): YassifySwitch {
  const storage = new Map<string, unknown>(stored ? [['atlas-yassify:on', stored]] : []);
  return new YassifySwitch({
    loadLocalStorage: (key: string) => storage.get(key) ?? null,
    saveLocalStorage: (key: string, value: unknown) => storage.set(key, value),
  } as unknown as App);
}

function atlas(): { api: AtlasApi; removeSetting: () => void; removeOverlay: () => void } {
  const removeSetting = vi.fn();
  const removeOverlay = vi.fn();
  const api = {
    apiVersion: { major: 0, minor: 1 },
    atlasVersion: '1.0.0',
    appearance: { addSetting: vi.fn(() => removeSetting) },
    tokens: { addOverlay: vi.fn(() => removeOverlay) },
  };
  return { api, removeSetting, removeOverlay };
}

const props = { image: 'data:image/webp;base64,AA', span: 1.3 };

it('adds the switch, and the props while it is on, and takes both back', () => {
  const { api, removeSetting, removeOverlay } = atlas();
  const yassify = yassifySwitch('on');
  const undress = dressTokens(api, yassify, props);
  expect(api.appearance.addSetting).toHaveBeenCalledTimes(1);
  expect(api.tokens.addOverlay).toHaveBeenCalledWith(props);

  yassify.set(false);
  expect(removeOverlay).toHaveBeenCalledTimes(1);
  yassify.set(true);
  expect(api.tokens.addOverlay).toHaveBeenCalledTimes(2);

  undress();
  expect(removeSetting).toHaveBeenCalledTimes(1);
  expect(removeOverlay).toHaveBeenCalledTimes(2);
  yassify.set(false);
  expect(removeOverlay).toHaveBeenCalledTimes(2);
});

it('takes every API from 0.1 to the end of major 1, and none that lacks what it calls', () => {
  const { api } = atlas();
  const at = (major: number, minor: number): unknown => readAtlasApi({ ...api, apiVersion: { major, minor } });
  for (const [major, minor] of [[0, 1], [0, 3], [0, 12], [1, 0], [1, 7]] as const) expect(at(major, minor), `${major}.${minor}`).toMatchObject({ apiVersion: { major, minor } });
  for (const [major, minor] of [[0, 0], [2, 0], [0, -1], [0, 1.5]] as const) expect(at(major, minor), `${major}.${minor}`).toBe('mismatch');
  // `currentApi`, where Atlas names it, counts before the version kept for older plugins.
  expect(readAtlasApi({ ...api, apiVersion: { major: 0, minor: 3 }, currentApi: { major: 2, minor: 0 } })).toBe('mismatch');
  expect(readAtlasApi({ ...api, apiVersion: undefined, currentApi: { major: 1, minor: 0 } })).toMatchObject({ currentApi: { major: 1 } });
  expect(readAtlasApi({ ...api, tokens: {} })).toBe('mismatch');
  expect(readAtlasApi({ ...api, apiVersion: undefined })).toBe('mismatch');
  expect(readAtlasApi(undefined)).toBeNull();
});
