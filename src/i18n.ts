/** Atlas Yassify's texts. Atlas' dialog frame asks for `common.close` (`vite.config.mts` gives it this module for Atlas' own). */
const STRINGS = {
  'common.close': 'Close',
  'atlasMismatch': 'Atlas Yassify does not fit this version of Atlas VTT. Update both to their latest versions.',
  'appearance.yassify': 'Yassify',
  'appearance.yassifyHint': 'Give every token some pizzazz.',
  'appearance.deYassify.title': 'De-yassify Atlas',
  'appearance.deYassify.sure': 'Are you sure you want to de-Yassify Atlas?',
  'appearance.deYassify.extraSure': 'Are you extra sure you want to de-Yassify Atlas?',
  'appearance.deYassify.yes': 'Yes',
  'appearance.deYassify.no': 'No',
  'appearance.deYassify.working': 'De-yassifying…',
  'appearance.deYassify.checking': 'Checking security…',
  'appearance.deYassify.slow': 'Hey, this is taking quite a while. Do you want to continue?',
  'appearance.deYassify.slowSure': 'Are you sure you want to continue?',
  'appearance.deYassify.failed': 'Turning it off failed.',
  'appearance.deYassify.ok': 'OK',
  'appearance.deYassify.captcha': 'Select all squares with a mimic',
  'appearance.deYassify.captchaHint': 'Click verify once there are none left',
  'appearance.deYassify.photoHint': 'If there are none, click skip. There are always some.',
  'appearance.deYassify.square': 'Square {number}',
  'appearance.deYassify.verify': 'Verify',
  'appearance.deYassify.newSquares': 'New squares',
  'appearance.deYassify.rigged1': 'Nope, you did it wrong. You have to do it again.',
  'appearance.deYassify.rigged2': 'Please also check the new images.',
  'appearance.deYassify.chestClicked': 'That was a chest. Clearly a chest. Again.',
  'appearance.deYassify.mimicLeft': 'A mimic got away. Do it again.',
  'appearance.deYassify.stillLoading': 'Please wait for the new images.',
} as const;

export type MessageKey = keyof typeof STRINGS;

/** The text for `key`, its `{name}` placeholders filled from `values`. */
export function t(key: MessageKey, values?: Readonly<Record<string, string | number>>): string {
  const text: string = STRINGS[key];
  return values ? text.replace(/\{(\w+)\}/g, (placeholder, name: string) => String(values[name] ?? placeholder)) : text;
}
