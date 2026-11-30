// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { getDomHost } from 'src/app/host/dom';
import { pluginDomHost } from 'src/app/plugin/host/dom';
import AtlasYassify from '../main.ts';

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
