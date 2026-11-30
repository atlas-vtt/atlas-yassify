import type { AtlasApi, TokenOverlay } from 'src/app/api/apiTypes';
import { mountYassifyRow } from './YassifyRow';
import type { YassifySwitch } from './yassifySwitch';

/** Puts the switch in Atlas' Appearance settings and the props on every token while it is on; returns what takes both back. */
export function dressTokens(api: AtlasApi, yassify: YassifySwitch, props: TokenOverlay): () => void {
  const removeSetting = api.appearance.addSetting((el) => mountYassifyRow(el, yassify));
  let removeProps: (() => void) | null = null;
  const follow = (): void => {
    const on = yassify.get();
    if (on && !removeProps) {
      removeProps = api.tokens.addOverlay(props);
    } else if (!on && removeProps) {
      removeProps();
      removeProps = null;
    }
  };
  follow();
  const stopFollowing = yassify.subscribe(follow);
  return () => {
    stopFollowing();
    removeSetting();
    removeProps?.();
  };
}
