import 'obsidian';
import type { EventRef } from 'obsidian';

declare module 'obsidian' {
  interface Workspace {
    /** Triggered by Atlas VTT when its API is ready for other plugins, with the API; again after every load. */
    on(name: 'atlas-vtt:api-ready', callback: (api: unknown) => unknown, ctx?: unknown): EventRef;
    /** Triggered by Atlas VTT when it unloads: what other plugins added to it is gone. */
    on(name: 'atlas-vtt:api-unload', callback: () => unknown, ctx?: unknown): EventRef;
  }
}
