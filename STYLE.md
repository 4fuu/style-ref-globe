# Globe style notes

The piece is a small instrument: a quiet sphere of monochrome dots on a nearly black page, one orange accent, and a fan of country names that turns past a fixed pointer down its right side. Everything is measured to reproduce the reference component exactly: the same dot field, dial angles, typography, pin, ripple and springs.

## What to study

- **The globe is one field of dots, not a texture.** 33,015 evenly spaced points cover the sphere with a golden-angle spiral. Each dot is either on or off: land dots use an ordered-dither threshold to fall into shadow, sea dots are a faint stipple that barely shows the ball, and every dot near the rim thins out with `0.5 + 0.5 * z^0.7`.
- **The dial is the globe's radius, extended.** Words start at `R = G + 2.1 × fontSize` from the globe's centre and rotate about that centre, so they fan like spokes. The chosen country sits at 0° and points straight right, held between `[` and `]`; neighbours fade and turn away until they vanish past ±1.22 rad.
- **One accent.** `#ff6b2c` is reserved for the resting country, its dots, the pin and the ripple; the globe itself is `#e0e0e0` at several opacities. Nothing else competes.
- **Motion is all springs and wind-down.** The dial is a critically damped spring (`ω = 15`), the globe follows at `ω = 8.5, ζ = 0.92`, coasting decays exponentially, and fast dialing adds spin that winds back to the nearest whole turn.

## Stage and colour

The reference clip is 1760 × 1120 at 2×: an 880 × 560 viewport with the 600 × 420 component centered at `(140, 70)`. All values below are CSS px at 1×.

| Token | Value | Role |
| --- | --- | --- |
| Page | `#111111` | Backdrop and the pin head's fill |
| Text | `#e0e0e0` | Dial words, globe ink, brackets |
| Text mid / dim | `rgb(224 224 224 / 0.6)` / `0.38` | Brackets at rest / away from rest |
| Accent | `#ff6b2c` | Chosen country, pin, ripple crest; light theme `#e8470b` |
| Type | Geist Variable 400, 15 px / 1.25, `-0.01em` | Dial words and brackets |
| Globe ink opacity | sea `0.12`, land-off `0.16`, land `0.9` | `--glb-ring` uses page colour for the pin outline |
| Chosen country | off-dots `0.38`, on-dots `1.0` | `0.28 + 0.1 × hl` and full accent |

## Layout on the 600 × 420 component

| Value | Formula | At 600 × 420 |
| --- | --- | --- |
| Type size `fs` | `clamp(G / 10.5, 12, 15)` | 15 px |
| Globe radius `G` | `min(170, (w − words − gap − 16) / 2, (h − 2fs) / 2 / sin(1.22) − gap, h / 2 − 6)` with `words = 10.5fs`, `gap = 2.1fs` | 170 px |
| Globe centre | `gx = (w − (2G + gap + words)) / 2 + G`, `gy = h / 2` | `(205.5, 210)` |
| Dial radius `R` | `G + gap` | 201.5 px |
| Row pitch `item` | `1.72 × fs` | 25.8 px |
| Row angle `dth` | `item / R` | 0.12804 rad (7.34°) |
| Visible span | ±1.22 rad | 19 rows visible, 25 options in the DOM pool |
| Dots `n` | `clamp(4πG² / 11, 3000, 200000)` | 33,015 |
| Dot spacing | `G × √(4π / n)` | 3.32 px |
| Dot radius | `max(0.45, spacing × 0.26)` | 0.862 px |

The component is responsive: it fills its container up to 600 px wide at a 10:7 ratio, solving `fs` and `G` twice so type and globe settle together. The dome layout uses `max-width: 960px`, a 2:1 ratio, `fs = clamp(w / 45, 12, 15)`, `G = min(w/2 − 2, (h − top)/0.94)`, and turns each word about a centre below the frame.

## The dot field

Each point `i` of the golden-angle spiral has sphere coordinates `(X, Y, Z)` in the Earth frame (x east at 0°, y north, z out at 0° longitude):

```text
y = 1 − 2(i + 0.5) / n,  r = √(1 − y²),  a = i × 2.399963
lat = asin(y),  lng = atan2(sin a, cos a)
X = r sin(lng),  Y = y,  Z = r cos(lng)
```

- **World lookup.** A 720 × 360 half-degree grid (row-major from 90°N, 180°W) marks each cell as sea, other land, or a country index. It is stored run-length encoded as base64 byte pairs in `globe-countries.js`.
- **Dither.** An 8 × 8 Bayer matrix is indexed by latitude and longitude quantised into `cols = round(2√n)` and `rows = round(√n)` cells. Threshold `T = 0.03 + 0.94 × Bayer`, which stays inside `(0, 1)` so no dot is always on or off.
- **Projection.** Yaw about the poles (`yaw` follows the selected country's longitude; extra `spin` comes from fast dialing), then pitch about the x-axis (`pitch` follows latitude, reduced by the dome's tip so the chosen country sits under the marker). Only dots with `z > 0.03` are drawn.
- **Lighting.** Light direction `normalize(-0.42, 0.5, 0.76)` from the upper left. `v = (0.16 + 0.95 × max(0, N·L)) × rim`, `rim = 0.5 + 0.5 × z^0.7`. Sea draws when `0.5v > T`; land draws bright when `v > T`, otherwise as a dim off-dot.
- **Chosen country.** Once the dial settles, `hl` eases to 1. Its dots use threshold `1.2v + 0.3`, grow by `1 + 0.4..0.85 × hl` depending on dot count, and draw in the accent. China's highlight also lights Taiwan's cells (`joined` in the engine), while Taiwan stays its own dial entry. Countries with fewer than four dots get one 2.6 px accent dot at the globe's centre, under the pin.

## Dial geometry

For option `k` in the 25-word pool, `i = round(p) + k − 12` and `θ = (i − p) × dth`:

```text
opacity   = fade × (0.36 + 0.64 × near)
fade      = 1 − (|θ| / (1.22 + dth))^2.2
near      = max(0, 1 − |i − p|)
transform = rotate(θ) translate3d(R, -50%, 0)
```

Words are hidden past `1.22 + dth`. The opening bracket sits `R − 1em` from the centre and the closing bracket follows the interpolated width of the names passing through the pointer plus `0.45 × fs`. A vertical mask fades the dial out at 13% from the top and bottom. At rest the brackets brighten from dim to mid; with `:focus-visible` on the dial they take the accent.

## Motion and the landing ripple

| Element | Model | Constants |
| --- | --- | --- |
| Dial snap | critically damped spring | `ω = 15`, `ζ = 1`; snaps when `|p − target| < 0.002` and `|v| < 0.02` |
| Coast | exponential decay while `|v| > 1.5` and no target | `v *= exp(−2.4 dt)`; then targets `round(p + 0.08 v)` |
| Wheel / trackpad | follows deltas 1:1, tracks speed for spin | notch when `|deltaY| ≥ 50`, integer and no `deltaX`; idle 140 ms |
| Globe follow | spring on yaw and pitch | `ω = 8.5`, `ζ = 0.92`; yaw takes the short way round |
| Spin | extra yaw from fast dialing | `fast = max(0, speed − 5)`, target `dir × fast × 0.22`; winds back with `ω = 6, ζ = 1` to a whole turn |
| Highlight | exponential ease | rate 5 on settle, 14 when leaving |
| Ripple | two cloth-like rings, 1.9 s life | ring 1 at `t = 0`, depth 1; ring 2 at `t = 0.28 s`, depth 0.55; radius `1.9(1 − (1 − u)^1.7)` rad |

The ripple is not a flat ring drawn on top: each ring lifts the sphere's dots by `depth × 0.05 × exp(−dd²)`, pulls them toward the ring, tilts their lighting normal along the slope and lights crests as a separate dot class. A crest threshold `2.2 × crestLit > T` picks the bright ridge dots. The country sits at the projection centre, so the rings spread outward from it like a drop on cloth.

## Marker and pin

The marker is a zero-size anchor at the globe's centre, offset to the chosen country:

- **Stem:** 2 × 17 px, accent, `clip-path: polygon(0 0, 100% 0, 100% 78%, 50% 100%, 0 78%)`, scales up from the bottom over 320 ms.
- **Head:** 13 px open ring, 2 px accent border, page-colour fill, 16 px above the anchor, pops in after 120 ms over 500 ms with a small overshoot.
- **Halo:** 22 px ring, 1.5 px accent border, repeats every 2.4 s after a 300 ms delay, scaling from 0.3 to 1.5 and fading out.
- **Outline:** two `drop-shadow(0 0 0.75px #111111)` filters keep the pin readable over bright dots.
- **Reduced motion:** the pin appears without keyframes and the halo rests at 0.5 opacity.

## Input, sound and lifecycle

The full globe and the list share a pointer handler. The press location locks the gesture until release, even across the globe edge. After 4 px of travel, a drag inside the sphere changes yaw and pitch directly. The fixed pin reads the world grid at latitude `pitch`, longitude `−yaw`. On release, the globe springs to the highlighted entry’s coordinates while the pin stays visible. The selection commits when the globe settles. Water or an unlisted region clears the highlight and keeps the current view and previous selection. Dragging the list, scrolling or typing returns control to the dial springs. Typed names accumulate for 700 ms.

Sound is synthesized in the browser, no files: each passed country ticks with a 30 ms noise burst through a 4200 Hz band-pass (`Q = 3`, gain 0.12 decaying in 12 ms), throttled to 30 ms; settling plays a sine from 620 to 420 Hz over 80 ms at gain 0.09. Audio starts only after the first pointer, key or touch gesture.

`mount()` wraps construction in Strict Mode: it patches `addEventListener`, `ResizeObserver`, `MutationObserver` and `IntersectionObserver` to record and clean up everything an engine registers, then reverts DOM changes on dispose. A `ResizeObserver` re-lays out and re-renders on resize; a `MutationObserver` clears cached colours when `data-theme` changes; `document.fonts.ready` re-renders once Geist has loaded.

## Public API

`Globe` accepts `value`, `defaultValue`, `onValueChange`, `countries`, `sound`, `layout`, `label` and `className`, plus standard div attributes. `COUNTRIES` is exported as `{ code, name, lat, lng }[]`. The engine class `GlobeDial` is usable without React by passing a root containing `.glb-canvas`, `.glb-dial` with 25 `.glb-opt` spans, and the two `.glb-bracket` elements.
