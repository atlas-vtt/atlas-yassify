import type { ApiVersion } from 'src/app/api/apiTypes';
import { isRecord } from 'src/app/utils/guards';
import changelog from '../CHANGELOG.md?raw';
import icon from '../assets/icon.webp';
import { OLDEST_API } from './atlasConnection';

interface CompanionNote {
  readonly version: string;
  readonly markdown: string;
}

/** What this plugin tells Atlas about itself (API 0.4, `companions.signIn`), so Atlas' updates window shows it. */
export interface CompanionSignIn {
  readonly id: string;
  readonly repository: string;
  readonly needsApi: ApiVersion;
  readonly icon: string;
  readonly notes: readonly CompanionNote[];
}

/** The releases of `CHANGELOG.md`: a `## x.y.z` heading over each one's bullets, newest first. */
export function changelogNotes(text: string): CompanionNote[] {
  return text.split(/^## /m).slice(1).map((release) => {
    const [version = '', ...lines] = release.split(/\r?\n/);
    return { version: version.trim(), markdown: lines.join('\n').trim() };
  });
}

export const SIGN_IN: CompanionSignIn = {
  id: 'atlas-yassify',
  repository: 'atlas-vtt/atlas-yassify',
  needsApi: OLDEST_API,
  icon,
  notes: changelogNotes(changelog),
};

/** Signs in where Atlas has an updates window for other plugins (`api` is unchecked); returns what signs out. */
export function signIn(api: unknown): () => void {
  const companions = isRecord(api) ? api.companions : undefined;
  if (!isRecord(companions) || typeof companions.signIn !== 'function') return () => undefined;
  const signOut: unknown = Reflect.apply(companions.signIn, companions, [SIGN_IN]);
  return typeof signOut === 'function' ? () => { Reflect.apply(signOut, undefined, []); } : () => undefined;
}
