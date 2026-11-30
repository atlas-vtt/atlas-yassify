# Atlas VTT parts

Atlas Yassify's dialog, buttons, switch, spinner, tooltip and notice are Atlas VTT's own, so they look and behave
like the rest of Atlas. The files under `src/`, `styles/` and `vite/` are copied unchanged from
[Atlas VTT](https://github.com/atlas-vtt/atlas-vtt) 0.21.3, at the same paths, under Atlas VTT's licence
(AGPL-3.0-only, the same as this plugin's). Two files are not Atlas' own: `src/app/i18n/index.ts` hands Atlas' parts
this plugin's texts, and `src/app/host/portalHost.ts` finds the host Atlas already made instead of making a second one.

Their stylesheets are left out of the build: Atlas, which this plugin needs, already carries them.

To take a newer Atlas' parts, copy the same files from that version's tag and run `npm run check`.
