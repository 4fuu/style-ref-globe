# Globe

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)

A pixel replica of the Globe country switcher: a globe of 1-bit dots on a `#111111` stage with all 209 countries on a dial down its right side. Scroll, drag, click or type to turn the dial; the globe turns to each country as it comes round and spins faster the faster you turn it. When it comes to rest, the country's dots take the accent orange, a pin drops onto it, and a ripple runs out across the globe.

Built with React 19, TypeScript, Canvas 2D and Vite. The Geist variable font is bundled, so the page makes no network requests at runtime.

**[Try Globe](https://4fuu.github.io/style-ref-globe/)** · [Style notes](STYLE.md)

<p align="center">
  <a href="examples/media/demo.mp4"><img src="examples/media/demo.gif" width="600" alt="Scrolling the country dial, dragging to spin the globe, and settling on China and Japan with an orange highlight, pin and ripple"></a>
</p>

<p align="center">
  <a href="examples/media/demo.mp4"><strong>Full demo (MP4)</strong></a> · 32 seconds · 1760 × 1120 · 30 fps · <a href="examples/media/states.png">Key states</a>
</p>

![Reference clip frame and Globe replica side by side](examples/media/comparison.png)

## Interaction

- **Scroll the mouse wheel** over the globe to step one country per notch. Trackpads follow the fingers and coast on their own momentum; fast turns spin the globe faster and wind back to whole turns when the dial slows.
- **Drag vertically** on the globe to turn the dial. Releasing while moving flings it; holding still for 80 ms before release cancels the fling. Click any country name on the dial to turn straight to it.
- **Keyboard.** Focus the dial, then use `↑` / `↓` or `←` / `→`, `PageUp` / `PageDown`, `Home` / `End`, or type a country name within 700 ms (`ind` → India). The brackets turn orange while the dial has keyboard focus.
- **Settle.** Once the dial stops on a country, the globe eases onto that country's coordinates, its dots light in `#ff6b2c` and grow a size, a pin drops above it, and a two-ring ripple spreads out across the dots over 1.9 seconds. Small countries get a single accent dot under the pin when they have too few dots of their own. China's highlight includes Taiwan's dots; Taiwan remains a separate entry on the dial.
- **Sound.** Ticks as countries pass and a soft knock on settle are synthesized with Web Audio after the first gesture; set `sound={false}` to mute.
- **Layout.** `layout="side"` (default) shows the whole globe with the dial down its right side. `layout="dome"` shows the top half of the globe rising from the bottom edge with the dial curving over it.

## Use the component

```tsx
import { useState } from "react";
import { Globe } from "./components/globe";

export function CountryPicker() {
  const [country, setCountry] = useState("JP");
  return <Globe value={country} onValueChange={setCountry} />;
}
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | — | Controlled ISO 3166 code. Changing it turns the dial there. |
| `defaultValue` | `string` | visitor's region | Starting country when uncontrolled, guessed from `navigator.languages` (`en-IN` → `IN`). Falls back to the first country. |
| `onValueChange` | `(code: string) => void` | — | Called with the ISO code when the dial comes to rest on a different country. |
| `countries` | `Country[]` | `COUNTRIES` | Countries on the dial, in order. `COUNTRIES` is exported to filter from. |
| `sound` | `boolean` | `true` | Tick per country and knock on settle. |
| `layout` | `"side" \| "dome"` | `"side"` | Dial down the globe's side, or over the top of a half globe. |
| `label` | `string` | `"Country"` | Accessible name for the dial listbox. |

The component fills the width it is given, up to 600 px, at a 10:7 aspect ratio. At 600 × 420 the globe radius is 170 px, the dial radius 201.5 px and type is 15 px; below that everything scales together down to 12 px type. The demo centers it in an 880 × 560 viewport, matching the 1760 × 1120 reference clip at 2×.

## Files

| File | Role |
| --- | --- |
| [`src/components/globe.tsx`](src/components/globe.tsx) | React wrapper, exported `COUNTRIES`, dial pool and brackets |
| [`src/components/globe.css`](src/components/globe.css) | Layout, dial masks, brackets, pin and keyframes |
| [`src/lib/globe-engine.js`](src/lib/globe-engine.js) | `GlobeDial`: sphere dots, projection, dial physics, ripple, sound |
| [`src/lib/globe-countries.js`](src/lib/globe-countries.js) | 209 countries and the ½° world grid from Natural Earth |
| [`src/lib/mount.js`](src/lib/mount.js) | Strict Mode-safe mount/dispose wrapper |
| [`src/fabric.css`](src/fabric.css) | Fabric Kit theme tokens used by the component |

## Run locally

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. `npm run build` type-checks and writes the static site to `dist/`; the [Pages workflow](.github/workflows/pages.yml) publishes that directory on pushes to `main`.

## License

The project uses the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE). The Globe component, rendering engine and country dataset are adapted from [Fabric Kit](https://github.com/inkspireadi/fabric-kit) by Aditya Sur under the MIT License; the original notice is in [`public/licenses/fabric-kit-MIT.txt`](public/licenses/fabric-kit-MIT.txt). Geist is licensed under the SIL Open Font License 1.1, included in [`public/licenses/Geist-OFL.txt`](public/licenses/Geist-OFL.txt). The reference video is not distributed; `examples/media/comparison.png` shows one frame beside the replica.
