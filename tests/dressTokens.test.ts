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

it('takes only the API version it was built for', () => {
  const { api } = atlas();
  expect(readAtlasApi(api)).toBe(api);
  expect(readAtlasApi({ ...api, apiVersion: { major: 0, minor: 2 } })).toBe('mismatch');
  expect(readAtlasApi({ apiVersion: { major: 0, minor: 1 } })).toBe('mismatch');
  expect(readAtlasApi(undefined)).toBeNull();
});
