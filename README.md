# LAYOVER

[Open the luggage tour](https://layover-luggage.vercel.app/) · [Build checks](https://github.com/jatindevz/layover-luggage/actions/workflows/storefront.yml)

Open a carry-on to discover a miniature Tokyo. Scroll on to Amalfi and Iceland, pack the case, then compare three sizes and nine finishes. Drag a case to turn it or use the arrow keys when the case has focus. Home resets the view.

[![LAYOVER home page with the orange Cabin 01 suitcase](docs/layover.jpg)](https://layover-luggage.vercel.app/)

Built with AI · Vibe coded. This is an interactive luggage concept. Prices, capacities and specifications are illustrative. Your bag stays in the browser. The demo takes no payments or orders.

## Run locally

Use Node.js 24 and Python 3. The client uses local Three.js modules and fonts.

```sh
npm ci
npm test
npm start
```

Open [the local site](http://127.0.0.1:5192/). Try [the lightweight tour](http://127.0.0.1:5192/?lite) to see the pre-rendered sequence without WebGL. Free rotation requires WebGL 2. The motion control remembers your preference and follows your system setting until you choose one.

## Project structure

| Directory | Purpose |
| --- | --- |
| `src/domain/` | Luggage catalog, scroll interpolation, scene poses and saved bag validation |
| `src/application/` | Navigation, scroll and drag input, motion settings and rendering loop |
| `src/presentation/` | HTML, responsive styles, product selection, bag and boarding pass |
| `src/infrastructure/scene/` | Procedural luggage and miniature worlds, shaders, texture atlas, packing and worker |
| `public/` | Rendered frames, fonts, Three.js and third-party license files |
| `scripts/` | Static build that resolves module imports and preserves the worker's relative paths |
| `tests/` | Geometry, timing, reversibility, saved selections and asset checks |

## Build and publish

Run `npm run build` for the static site in `dist/`. GitHub Actions runs the checks on main and pull requests and archives passing main builds. The Vercel configuration runs the same checks and serves the generated directory. Keep the licenses in `public/lib/` with the distributed files.

Deep links include `#departure`, `#tokyo`, `#amalfi`, `#iceland`, `#pack` and `#collection`.
