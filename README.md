# Atlas Yassify

Atlas Yassify gives every token on your [Atlas VTT](https://github.com/atlas-vtt/atlas-vtt) maps some pizzazz. Each token wears a hand-painted bow, shows off its nails and holds a big tumbler, on the map and in the player window.

## Requirements

- Atlas VTT 0.21.0 or later, installed and turned on.

When Atlas and Atlas Yassify do not fit together, Atlas Yassify says so once and leaves your tokens as they are. Update both to their latest versions.

## Using it

Open Atlas' **Appearance settings** and switch on **Yassify**. Each device keeps its own choice.

Turning it off again takes some convincing. If you would rather skip that, turn off Atlas Yassify under **Settings → Community plugins**: every bow, nail and tumbler goes at once.

## Privacy

Atlas Yassify makes no network requests. Its pictures are bundled in the plugin. It keeps its switch in Obsidian's local storage on this device.

## Building

```sh
npm ci
npm run check   # typecheck, lint, tests and build
```

`npm run build` writes `main.js` and `styles.css` next to `manifest.json`. The dialog, buttons, switch, spinner, tooltip and notice are Atlas VTT's own parts, copied into [`atlas/`](atlas/README.md).

## Licence

[GNU Affero General Public License v3.0](LICENSE). The bundled packages and pictures are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
