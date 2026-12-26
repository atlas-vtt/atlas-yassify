import { Plugin } from 'obsidian';
import { installDomHost } from 'src/app/host/dom';
import { pluginDomHost } from 'src/app/plugin/host/dom';
import { showNotice } from 'src/app/ui/notice';
import tokenProps from './assets/token-yassify.webp';
import { API_READY_EVENT, API_UNLOAD_EVENT, atlasApiOf, readAtlasApi } from './src/atlasConnection';
import { signIn } from './src/companionSignIn';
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
  /** The API Atlas handed out last, fitting or not. */
  private connected: unknown = undefined;
  private takeBack: (() => void)[] = [];
  private unloaded = false;
  private warned = false;
  private uninstallDomHost: (() => void) | null = null;

  onload(): void {
    // The Atlas parts bundled here (the notice's motion) reach the DOM through Atlas' host, in this plugin's own copy.
    this.uninstallDomHost = installDomHost(pluginDomHost);
    const yassify = new YassifySwitch(this.app);
    const { workspace } = this.app;
    const connect = (value: unknown): void => {
      // Obsidian still calls a layout-ready callback of a plugin turned off before the layout was ready.
      if (this.unloaded || value === this.connected) return;
      this.disconnect();
      this.connected = value;
      const api = readAtlasApi(value);
      if (api === 'mismatch') {
        if (!this.warned) showNotice(t('atlasMismatch'));
        this.warned = true;
      } else if (api) {
        this.takeBack.push(dressTokens(api, yassify, TOKEN_PROPS));
      }
      // An Atlas this plugin does not fit still shows it in the updates window, with the release that fits. Last, so
      // nothing that goes wrong with it keeps the props from the tokens or on them.
      this.takeBack.push(signIn(value));
    };
    this.registerEvent(workspace.on(API_READY_EVENT, connect));
    this.registerEvent(workspace.on(API_UNLOAD_EVENT, () => this.disconnect()));
    workspace.onLayoutReady(() => connect(atlasApiOf(this.app)));
  }

  onunload(): void {
    this.unloaded = true;
    closeDeYassifyDialogs();
    this.disconnect();
    this.uninstallDomHost?.();
    this.uninstallDomHost = null;
  }

  private disconnect(): void {
    for (const undo of this.takeBack.splice(0)) undo();
    this.connected = undefined;
  }
}
