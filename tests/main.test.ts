// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { getDomHost } from 'src/app/host/dom';
import { pluginDomHost } from 'src/app/plugin/host/dom';
import AtlasYassify from '../main.ts';
import { readFileSync } from 'node:fs';

function app(): unknown {
  return {
    workspace: { on: () => ({}), onLayoutReady: () => undefined },
    loadLocalStorage: () => null,
    saveLocalStorage: () => undefined,
  };
}

it('gives the bundled Atlas parts its DOM host while loaded, and hands the previous one back on unload', () => {
  const before = getDomHost();
  const plugin = new AtlasYassify(app() as never, {} as never);
  plugin.onload();
  expect(getDomHost()).toBe(pluginDomHost);
  plugin.onunload();
  expect(getDomHost()).toBe(before);
});

/** Obsidian with Atlas' plugin in its registry, and the moments Atlas and Obsidian announce. */
function obsidianWithAtlas() {
  const listeners = new Map<string, (api?: unknown) => void>();
  let layoutReady: () => void = () => undefined;
  const atlas: { api?: unknown } = {};
  const obsidian = {
    ...(app() as object),
    plugins: { plugins: { 'atlas-vtt': atlas } },
    workspace: { on: (name: string, listener: () => void) => { listeners.set(name, listener); return {}; }, onLayoutReady: (ready: () => void) => { layoutReady = ready; } },
  };
  return {
    obsidian,
    layoutReady: () => layoutReady(),
    load: (api: unknown) => { atlas.api = api; listeners.get('atlas-vtt:api-ready')?.(api); },
    unload: () => { delete atlas.api; listeners.get('atlas-vtt:api-unload')?.(); },
  };
}

/** An Atlas API of `version` that keeps what is signed in and which settings rows it has. */
function atlasApi(major: number, minor: number) {
  const signedIn = new Set<{ id: string }>();
  const rows = new Set<unknown>();
  const added = <T>(to: Set<T>) => (item: T) => { to.add(item); return () => { to.delete(item); }; };
  return { signedIn, rows, api: { apiVersion: { major, minor }, appearance: { addSetting: added(rows) }, tokens: { addOverlay: () => () => undefined }, companions: { signIn: added(signedIn) } } };
}

const plugins: AtlasYassify[] = [];
function started(obsidian: unknown): AtlasYassify {
  const plugin = new AtlasYassify(obsidian as never, {} as never);
  plugins.push(plugin);
  plugin.onload();
  return plugin;
}
afterEach(() => { for (const plugin of plugins.splice(0)) plugin.onunload(); });

it('works with an Atlas updated while it runs, signed in once to the one that is there', () => {
  const { obsidian, layoutReady, load, unload } = obsidianWithAtlas();
  const plugin = started(obsidian);
  const before = atlasApi(0, 3);
  load(before.api);
  layoutReady();
  expect([before.signedIn.size, before.rows.size]).toEqual([1, 1]);
  unload();
  const after = atlasApi(0, 4);
  load(after.api);
  expect([before.signedIn.size, before.rows.size, after.signedIn.size, after.rows.size]).toEqual([0, 0, 1, 1]);
  plugin.onunload();
  expect([after.signedIn.size, after.rows.size]).toEqual([0, 0]);
});

it('tells Atlas its id, its repository, the oldest API it needs and its notes', () => {
  const { obsidian, load } = obsidianWithAtlas();
  started(obsidian);
  const { api, signedIn } = atlasApi(0, 4);
  load(api);
  const manifest = JSON.parse(readFileSync('manifest.json', 'utf8')) as { id: string; version: string };
  const [companion] = [...signedIn] as unknown as { notes: { version: string; markdown: string }[] }[];
  expect(companion).toMatchObject({ id: manifest.id, repository: 'atlas-vtt/atlas-yassify', needsApi: { major: 0, minor: 1 } });
  expect(companion!.notes.map(({ version }) => version)).toEqual([manifest.version, '0.1.2', '0.1.1', '0.1.0']);
  for (const { markdown } of companion!.notes) expect(markdown).toMatch(/^- \S/);
});

it('adds nothing to an Atlas it does not fit, but shows in its updates window', () => {
  const { obsidian, load } = obsidianWithAtlas();
  started(obsidian);
  const { api, signedIn, rows } = atlasApi(2, 0);
  load(api);
  expect([signedIn.size, rows.size]).toEqual([1, 0]);
});

it('works with an Atlas that has no updates window for other plugins', () => {
  const { obsidian, load } = obsidianWithAtlas();
  started(obsidian);
  const { api, rows } = atlasApi(0, 3);
  load({ ...api, companions: undefined });
  expect(rows.size).toBe(1);
});

it('dresses the tokens and takes it back though the sign-in goes wrong', () => {
  const { obsidian, load, unload } = obsidianWithAtlas();
  started(obsidian);
  const { api, rows } = atlasApi(0, 4);
  const broken = (): never => { throw new Error('no'); };
  expect(() => load({ ...api, companions: { signIn: broken } })).toThrow('no');
  expect(rows.size).toBe(1);
  unload();
  expect(rows.size).toBe(0);
  expect(() => load({ ...api, companions: { signIn: () => broken } })).not.toThrow();
  expect(() => unload()).toThrow('no');
  expect(rows.size).toBe(0);
});

it('stays away when it was turned off before the layout was ready', () => {
  const { obsidian, layoutReady, load } = obsidianWithAtlas();
  const plugin = started(obsidian);
  const { api, signedIn, rows } = atlasApi(0, 4);
  plugin.onunload();
  load(api);
  layoutReady();
  expect([signedIn.size, rows.size]).toEqual([0, 0]);
});
