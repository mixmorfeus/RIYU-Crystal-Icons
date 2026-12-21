# RIYU Crystal Icons

**Reactive vector material library — v1.0**

Created by RIYU SOFTWARE LAB to turn static SVG geometry into configurable, pointer-reactive crystal materials. Includes 58 original SVG assets, five palettes, nine settings and a standalone browser studio. No build step, external libraries, accounts or backend required.

## Quick start

Serve this directory over HTTP (ES modules and SVG fetches require a web server). With Python 3 already installed:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://localhost:8000. On Windows, `py -3` can replace `python`. For GitHub Pages, publish the root of the main branch; all asset paths are relative.

## Studio

Search and select icons, choose a palette, adjust size, opacity, edges, reactivity, light radius, spacing and hover lift, or disable reactive lighting. The original SVG and complete original library ZIP are available for download. Styled SVG export bakes in the current palette, opacity, edge opacity and size; it does not include pointer effects or layout settings. Settings reset on reload.

## Integration

See [the runnable example](examples/index.html). Load `engine/icon-system.css`, then import the two functions from `engine/icon-system.js` in a module.

```html
<link rel="stylesheet" href="./engine/icon-system.css">
<button id="icon"><img src="./icons/crystal-quantum.svg" alt="">Quantum</button>
<script type="module">
import { applyIconSettings, enhanceIcon } from './engine/icon-system.js';
const button = document.querySelector('#icon');
applyIconSettings(button, { iconPalette: 'gold', iconReaction: 70 });
await enhanceIcon(button, button.querySelector('img'));
</script>
```

The engine inherits CSS custom properties from the configured element. Set icon dimensions and layout in your own CSS. Supported palettes: `glauco`, `gold`, `indigo`, `silver`, `violet`. Settings: `iconSize` (32–96), `iconOpacity` (10–100), `iconEdge` (0–100), `iconReaction` (0–100), `iconRadius` (8–48), `iconGap` (4–32), `iconLift` (0–10), `iconPalette`, `iconReactive` (boolean). These ranges are enforced by Studio controls, not by the engine API.

## Scope and limitations

Designed for the supplied simple SVG geometries, not a general SVG renderer. Nested group transforms, text, masks, embedded images and arbitrary SVG styling are not preserved. Use trusted local SVG assets. Pointer illumination is disabled for touch and reduced-motion preferences. Static exports do not reproduce the interactive engine.

## License

MIT license proposed for this release; the owner must approve LICENSE before public distribution.
