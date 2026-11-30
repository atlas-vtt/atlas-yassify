import { getDomHost } from './dom';

/**
 * Atlas' host for floating UI under `<body>`, in place of Atlas' own module: a second copy of that module would take
 * Atlas' host for a stale one and remove it. Atlas makes it as soon as it shows any UI, and Appearance settings are
 * Atlas UI.
 */
export function portalHost(doc: Document = getDomHost().mainDocument()): HTMLElement {
  return doc.body.querySelector<HTMLElement>(':scope > .atlas-portal-host') ?? doc.body;
}
