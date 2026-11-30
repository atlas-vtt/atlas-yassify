/** The parts of Obsidian's API that the code under test reaches, for tests outside Obsidian. */
export function setIcon(parent: HTMLElement, iconId: string): void {
  parent.dataset.icon = iconId;
}

export class Notice {
  readonly messageEl: HTMLElement = document.createElement('div');
  constructor(message: string | DocumentFragment) {
    this.messageEl.append(message);
  }
  hide(): void {}
}

export class Plugin {
  constructor(readonly app: unknown, readonly manifest: unknown) {}
  registerEvent(ref: unknown): unknown {
    return ref;
  }
}
