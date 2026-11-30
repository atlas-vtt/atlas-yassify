import React from 'react';
import { createRoot } from 'react-dom/client';
import { createDialogShell } from 'src/app/ui/dialogShell';
import { t } from '../i18n';
import { DeYassifyGauntlet } from './DeYassifyGauntlet';
import type { DealRound } from './MimicCaptcha';
import bowPicture from '../../assets/bow.webp';

/** The close of each gauntlet still open, so unloading the plugin takes them with it. */
const openGauntlets = new Set<(deYassify: boolean) => void>();

/** Closes every open gauntlet as a No: the plugin is unloading, and its dialog must not outlive it. */
export function closeDeYassifyDialogs(): void {
  for (const close of [...openGauntlets]) close(false);
}

/**
 * Runs the de-yassify gauntlet in an Atlas dialog. True only once the GM got through all of it; any No, the close
 * button, a press beside the dialog or Escape keeps Yassify on.
 */
export function confirmDeYassify({ random, deal }: { random?: () => number; deal?: DealRound } = {}): Promise<boolean> {
  return new Promise((resolve) => {
    let done = false;
    const shell = createDialogShell(t('appearance.deYassify.title'), { icon: 'sparkles', onDismiss: () => close(false) });
    // The dialog is yassified too: the tokens' bow pinned on its top left corner.
    const frame = shell.dialog.parentElement;
    frame?.addClass('atlas-de-yassify-dialog');
    frame?.createEl('img', { cls: 'atlas-de-yassify__bow', attr: { src: bowPicture, alt: '', draggable: 'false' } });
    const root = createRoot(shell.dialog);
    function close(deYassify: boolean): void {
      if (done) return;
      done = true;
      openGauntlets.delete(close);
      root.unmount();
      shell.root.remove();
      resolve(deYassify);
    }
    openGauntlets.add(close);
    shell.root.addEventListener('click', (event) => {
      if (event.target === shell.root) close(false);
    });
    shell.root.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') close(false);
    });
    root.render(<DeYassifyGauntlet footer={shell.footer} onDone={close} {...(random && { random })} {...(deal && { deal })} />);
  });
}
