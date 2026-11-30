import { Plugin } from 'obsidian';
import { installDomHost } from 'src/app/host/dom';
import { pluginDomHost } from 'src/app/plugin/host/dom';
import { showNotice } from 'src/app/ui/notice';
import tokenProps from './assets/token-yassify.webp';
import type { AtlasApi } from 'src/app/api/apiTypes';
import { API_READY_EVENT, API_UNLOAD_EVENT, atlasApiOf, readAtlasApi } from './src/atlasConnection';
import { closeDeYassifyDialogs } from './src/deYassify/confirmDeYassify';
import { dressTokens } from './src/dressTokens';
import { YassifySwitch } from './src/yassifySwitch';
import { t } from './src/i18n';

/**
 * One picture of the props around a ring (the bow on top right, the manicured hand raised on the bottom left, the
 * tumbler on the bottom right), 1.3 ring diameters wide, since the props reach out past the ring.
 */
const TOKEN_PROPS = { image: tokenProps, span: 1.3 };

/** Atlas Yassify: every token on Atlas VTT's maps wears a bow, shows off its nails and holds a tumbler. */
export default class AtlasYassify extends Plugin {
  private api: AtlasApi | null = null;
  private undress: (() => void) | null = null;
  private warned = false;
  private uninstallDomHost: (() => void) | null = null;

  onload(): void {
    // The Atlas parts bundled here (the notice's motion) reach the DOM through Atlas' host, in this plugin's own copy.
    this.uninstallDomHost = installDomHost(pluginDomHost);
    const yassify = new YassifySwitch(this.app);
    const { workspace } = this.app;
    const connect = (value: unknown): void => {
      const api = readAtlasApi(value);
      if (api === this.api) return;
      this.disconnect();
      if (api === 'mismatch') {
        if (!this.warned) showNotice(t('atlasMismatch'));
        this.warned = true;
        return;
      }
      if (!api) return;
      this.api = api;
      this.undress = dressTokens(api, yassify, TOKEN_PROPS);
    };
    this.registerEvent(workspace.on(API_READY_EVENT, connect));
    this.registerEvent(workspace.on(API_UNLOAD_EVENT, () => this.disconnect()));
    workspace.onLayoutReady(() => connect(atlasApiOf(this.app)));
  }

  onunload(): void {
    closeDeYassifyDialogs();
    this.disconnect();
    this.uninstallDomHost?.();
    this.uninstallDomHost = null;
  }

  private disconnect(): void {
    this.undress?.();
    this.undress = null;
    this.api = null;
  }
}
