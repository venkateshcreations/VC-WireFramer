# VC-WireFramer

Designed and built by **[Venkatesh Ammireddy](https://venkateshcreations.github.io/portfolio/)** — Creative UX Director · AI-Native UX Architect · Design Director.

A local-first wireframing and prototyping studio for Windows. Draw product screens with a large wireframe component library, arrange them on boards, wire up clickable hotspots, and export PNG, SVG, PDF or editable project files. Everything runs offline; there are no accounts, cloud services, telemetry or network calls.

VC-WireFramer is built with Electron 33, React 19, TypeScript and Vite 6.

## Highlights

- **118 wireframe components** across Basic, Navigation, Forms, Buttons, Layout, Data, Media, Mobile and Markup categories.
- **Boards for every screen**: desktop, laptop, phone, tablet, square and slide presets, plus custom sizes up to 8000 x 8000.
- **Precise canvas editing**: draw, move, resize, rotate, align, distribute, group, lock, hide, duplicate, snap to objects or grid, zoom and pan.
- **Layers and reusable symbols**: drag layers to reorder or nest, create symbols from selections, update every instance from the source and detach copies when needed.
- **Clickable prototypes**: link elements to other boards or to external URLs, preview from the start board, navigate back and forward, and inspect the complete flow graph.
- **Embedded image assets**: import PNG, JPEG, SVG, WebP or GIF files and keep them inside the project file.
- **Portable project files**: one `.vcwf` JSON file contains boards, elements, symbols and images. Nothing depends on the original image paths.
- **Exports**: PNG and raster PDF at 1x to 4x, SVG, and editable `.vcwf` copies.
- **Desktop integration**: recent projects, file associations, native open/save dialogs, recovery of unsaved work, close confirmation and a built-in user guide.
- **Comfortable UI**: light, dark and system themes; keyboard shortcuts; collapsible panels and a local-first workflow.

## Quick start

Requirements: Windows 10 or newer, Node.js 20 or newer, npm 10 or newer.

```powershell
npm install
npm run dev
```

`npm run dev` starts Vite on port 5173 and launches Electron against the development server.

To run the production build locally:

```powershell
npm run build
npm start
```

`npm start` loads `dist/index.html`; build first if you have changed the source.

## Build a Windows installer

```powershell
npm run dist:dir   # unpacked app in release/win-unpacked
npm run dist       # NSIS installer and portable executable in release/
```

The expected release artifacts are:

- `release/VC-WireFramer-Setup-1.0.0.exe`
- `release/VC-WireFramer-1.0.0-portable.exe`

The first packaging run may download Electron Builder helper binaries. After that, builds can run from the local cache. See [docs/BUILDING.md](docs/BUILDING.md) for details.

## Tests

```powershell
npm test          # Vitest unit tests
npm run test:e2e  # production build plus headless Chromium smoke test
```

The end-to-end smoke test starts a local preview server, launches Microsoft Edge or Google Chrome in headless mode, and checks the workspace, component insertion, undo/redo, Layers, dialogs, board creation and browser errors. It writes a screenshot to `tests/e2e/output/smoke.png`.

Set `VCWF_BROWSER` to an executable path if Edge and Chrome are installed somewhere else.

## Using the app

1. Create a project from a template or a blank board.
2. Add components by clicking or dragging them from the Components panel.
3. Arrange them with the canvas, toolbar and Properties panel.
4. Add boards for more screens and set one as the prototype start.
5. Select an element and choose a board or URL in its Prototype link section.
6. Press Ctrl+P to preview, then click hotspots to navigate.
7. Save the project as `.vcwf` or export images and documents.

The full walkthrough is in [docs/USER-GUIDE.md](docs/USER-GUIDE.md). Press `?` in the app or open **Help > Keyboard Shortcuts** for the shortcut reference.

## Project files

VC-WireFramer saves a single JSON document with the extension `.vcwf`. The file includes:

- project metadata and a random project id
- boards with size, background, group and description
- elements with geometry, style, text, prototype links and component properties
- symbol definitions and their hidden source boards
- embedded image assets as data URLs
- the prototype start board

See [docs/FILE-FORMAT.md](docs/FILE-FORMAT.md) for the schema, coordinate rules and compatibility notes.

## Privacy

VC-WireFramer is offline by design:

- No analytics, telemetry, ads or crash reporting.
- No accounts, subscriptions or cloud storage.
- No network requests while drawing, saving or exporting.
- The only external action is opening an `http` or `https` URL that you explicitly attach to an element and click in prototype preview.

Projects, recent-file metadata and recovery snapshots stay in local app-data folders or wherever you save them.

## Repository layout

```text
electron/              Electron main process and secure preload bridge
src/                   React renderer
  canvas/              Canvas stage, text editor and prototype bar
  components/          UI, inspector, sidebars, dialogs and wireframe renderers
  export/              PNG, SVG, PDF and project export pipeline
  hooks/               Command, file and menu handling
  lib/                 Data model, geometry, snapping, clipboard, prototype helpers
  stores/              Zustand editor and UI stores
  templates/           Starter projects
tests/unit/            Vitest unit tests
tests/e2e/             Headless Chromium smoke test
scripts/               Icon and third-party notice generators
docs/                  User, architecture, format and build docs
build/                 Application icon assets
```

More detail is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## npm scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Run Vite and Electron in development |
| `npm run build` | Type-check and build the renderer into `dist/` |
| `npm start` | Launch Electron against the existing `dist/` build |
| `npm run typecheck` | Run TypeScript without emitting files |
| `npm test` | Run unit tests once |
| `npm run test:watch` | Run unit tests in watch mode |
| `npm run test:e2e` | Build, then run the headless browser smoke test |
| `npm run icon` | Regenerate `build/icon.ico` and `build/icon.png` |
| `npm run notices` | Regenerate `THIRD-PARTY-NOTICES.md` |
| `npm run dist:dir` | Build an unpacked Windows app in `release/win-unpacked` |
| `npm run dist` | Build the NSIS installer and portable executable |

## License

MIT. See [LICENSE](LICENSE). Third-party licenses are reproduced in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Copyright (c) 2026 Venkatesh Ammireddy.
