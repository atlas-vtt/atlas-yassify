import React, { useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { SettingToggleRow } from 'src/app/react/components/command-palette/SettingRows';
import { t } from './i18n';
import { confirmDeYassify } from './deYassify/confirmDeYassify';
import type { YassifySwitch } from './yassifySwitch';

/** Turning Yassify on takes one click; turning it off takes the de-yassify gauntlet. */
function toggle(yassify: YassifySwitch): void {
  if (!yassify.get()) {
    yassify.set(true);
    return;
  }
  void confirmDeYassify().then((deYassify) => {
    if (deYassify) yassify.set(false);
  });
}

export function YassifyRow({ yassify }: { yassify: YassifySwitch }): React.JSX.Element {
  const on = useSyncExternalStore(yassify.subscribe, yassify.get);
  return <SettingToggleRow label={t('appearance.yassify')} hint={t('appearance.yassifyHint')} value={on} onToggle={() => toggle(yassify)} />;
}

/** Shows the Yassify switch in `el`, Atlas' row for it in Appearance settings, until Atlas lets go of the row. */
export function mountYassifyRow(el: HTMLElement, yassify: YassifySwitch): () => void {
  const root = createRoot(el);
  root.render(<YassifyRow yassify={yassify} />);
  return () => root.unmount();
}
