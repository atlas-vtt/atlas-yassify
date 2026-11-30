import type { App } from 'obsidian';

/** `on` or `off`: words, as Obsidian drops falsy values. */
export const YASSIFY_STORAGE_KEY = 'atlas-yassify:on';

/** Whether every token wears its props, on this device (the vault's local storage). */
export class YassifySwitch {
  private on: boolean;
  private readonly listeners = new Set<() => void>();

  constructor(private readonly app: App) {
    this.on = app.loadLocalStorage(YASSIFY_STORAGE_KEY) === 'on';
  }

  get = (): boolean => this.on;

  set(on: boolean): void {
    if (on === this.on) return;
    this.on = on;
    this.app.saveLocalStorage(YASSIFY_STORAGE_KEY, on ? 'on' : 'off');
    for (const listener of [...this.listeners]) listener();
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
}
