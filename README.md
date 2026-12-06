<p align="center">
  <img src="build/icon.png" width="88" height="88" alt="VC-WireFramer application icon">
</p>

<h1 align="center">VC-WireFramer</h1>

<p align="center">
  <strong>Wireframe. Prototype. Ship.</strong><br>
  A calm, local-first interface studio for Windows.
</p>

<p align="center">
  <a href="https://venkateshcreations.github.io/VC-WireFramer/"><img src="https://img.shields.io/badge/website-live-4F7CFF?style=flat-square" alt="Live website"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3DA639?style=flat-square" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-1F6FEB?style=flat-square" alt="Windows 10 and 11">
  <img src="https://img.shields.io/badge/network-offline%20by%20design-2EA44F?style=flat-square" alt="Offline by design">
</p>

<p align="center">
  <a href="https://venkateshcreations.github.io/VC-WireFramer/"><strong>Website</strong></a> ·
  <a href="docs/USER-GUIDE.md"><strong>User guide</strong></a> ·
  <a href="docs/FILE-FORMAT.md"><strong>File format</strong></a> ·
  <a href="docs/ARCHITECTURE.md"><strong>Architecture</strong></a> ·
  <a href="https://github.com/venkateshcreations/VC-WireFramer/releases"><strong>Releases</strong></a>
</p>

<p align="center">
  <img src="webpage/images/app-dashboard.png" alt="The VC-WireFramer workspace showing the Orbit Dashboard board, component library, canvas, properties inspector and prototype tools" width="100%">
</p>

<p align="center">
  <sub>The Edit workspace: a component library, a generous board, a properties inspector and prototype tools in one offline desktop app.</sub>
</p>

VC-WireFramer is a desktop studio for thinking in interfaces. Place real wireframe components, arrange them on device-ready boards, connect clickable hotspots, and export something a room can review. Everything stays in one portable project file, on your computer, without an account or a network connection.

## Why VC-WireFramer

Most design tools ask you to set up a workspace, choose a plan, invite a team and wait for a cloud canvas. VC-WireFramer keeps the useful part: a fast canvas, a deep component set and a prototype you can click.

- **Local by architecture.** No accounts, no cloud, no telemetry and no network calls while you draw, save or export.
- **Built for rough ideas.** Wireframes should invite feedback, not look finished. Start loose and keep moving.
- **One file, start to finish.** Boards, symbols, prototype links and embedded images live inside a single `.vcwf` file.
- **Useful output on day one.** Export PNG, raster PDF, SVG or an editable project copy for handoff and archive.

## What's inside

- **118 wireframe components** across Basic, Navigation, Forms, Buttons, Layout, Data, Media, Mobile and Markup libraries.
- **Boards for every screen**: desktop, laptop, phone, tablet, square and slide presets, plus custom sizes up to **8000 × 8000**.
- **Precision canvas editing**: draw, move, resize, rotate, align, distribute, group, lock, hide, duplicate, snap to objects or grid, zoom and pan.
- **Layers and reusable symbols**: drag to reorder or nest, create a symbol from a selection, update every instance from the source and detach copies when needed.
- **Clickable prototypes**: link elements to other boards or external URLs, preview from the start board, navigate back and forward, and inspect the complete flow graph.
- **Embedded assets**: import PNG, JPEG, SVG, WebP or GIF files and keep them inside the project.
- **Portable project files**: one `.vcwf` JSON document contains boards, elements, styles, symbols, prototype links and images. Nothing depends on the original image paths.
- **Review-ready exports**: PNG and raster PDF at 1×–4×, editable SVG, and `.vcwf` project copies.
- **Desktop integration**: recent projects, `.vcwf` file associations, native open/save dialogs, recovery of unsaved work, close confirmation and a built-in user guide.
- **A workspace that gets out of the way**: light, dark and system themes, collapsible panels, keyboard shortcuts and a quiet local-first workflow.

## Screens

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="webpage/images/components-library.png" alt="VC-WireFramer component library filtered to Navigation components" width="100%">
      <sub><strong>118 components.</strong> Filter by library, then click or drag a block onto the board.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="webpage/images/prototype-flow.png" alt="The VC-WireFramer prototype flow map showing linked onboarding boards" width="100%">
      <sub><strong>Clickable flows.</strong> Link boards, set a start screen and inspect every destination.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="webpage/images/templates.png" alt="The VC-WireFramer new project template gallery" width="100%">
      <sub><strong>Six starter projects.</strong> SaaS landing, analytics dashboard, mobile app flow, product page, clickable prototype and brainstorm wall.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="webpage/images/mobile-flow.png" alt="VC-WireFramer mobile boards with phone screens arranged across the canvas" width="100%">
      <sub><strong>Every screen size.</strong> Desktop, laptop, phone, tablet, square, slide or a custom board.</sub>
    </td>
  </tr>
</table>

## Quick start

**Requirements:** Windows 10 or 11 (x64), Node.js 20 or newer and npm 10 or newer.

```powershell
git clone https://github.com/venkateshcreations/VC-WireFramer.git
cd VC-WireFramer
npm ci
npm run dev
```

This starts Vite on port `5173` and launches Electron against the development server. Closing the app also stops Vite.

To run the production renderer locally:

```powershell
npm run build
npm start
```

## Build a Windows app

```powershell
npm run dist:dir   # unpacked app in release/win-unpacked
npm run dist       # NSIS installer and portable executable in release/
```

The packaging command produces:

- `release/VC-WireFramer-Setup-1.0.0.exe`
- `release/VC-WireFramer-1.0.0-portable.exe`

The first packaging run may download Electron Builder helper binaries. Later builds use the local cache. See [docs/BUILDING.md](docs/BUILDING.md) for prerequisites, code signing notes and release details.

## From blank board to clickable flow

1. Create a project from a template or start with a blank board.
2. Add components by clicking or dragging them from the Components panel.
3. Arrange them with the canvas, toolbar and Properties inspector.
4. Add boards for more screens and set one as the prototype start.
5. Select an element and choose a board or URL in its Prototype link section.
6. Press <kbd>Ctrl</kbd>+<kbd>P</kbd> to preview, then click hotspots to navigate.
7. Save the `.vcwf` project or export images, SVG, PDF or a project copy.

The complete walkthrough lives in [docs/USER-GUIDE.md](docs/USER-GUIDE.md). Press `?` in the app or open **Help → Keyboard Shortcuts** for the shortcut reference.

## Privacy

> [!NOTE]
> VC-WireFramer is offline by design. There are no analytics, telemetry, ads, crash reporting, accounts, subscriptions or cloud storage.

Drawing, saving and exporting never reach a network connection. Projects, recent-file metadata and recovery snapshots stay in local app-data folders or wherever you save them. The only external action is opening an `http` or `https` URL that you explicitly attach to an element and click in prototype preview.

## Under the hood

- **Desktop:** Electron 33 with context isolation, sandboxing and a typed, allow-listed preload bridge.
- **Renderer:** React 19, TypeScript, Vite 6, Zustand 5 and a custom SVG canvas.
- **Exports:** PNG, SVG and raster PDF through a local export pipeline; project files remain plain JSON.
- **Security boundaries:** the renderer never receives Node.js or direct filesystem access. Project files are capped at 250 MB and imported images at 40 MB.

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for process boundaries, state, commands, canvas interaction and recovery design.

## Project files

A `.vcwf` file is a single JSON document containing project metadata, boards, elements, styles, prototype links, symbol definitions and embedded image assets as data URLs. It is the save format, the archive format and the handoff format.

See [docs/FILE-FORMAT.md](docs/FILE-FORMAT.md) for the schema, coordinate rules and compatibility notes.

## Development

### Quality checks

```powershell
npm run typecheck  # TypeScript, no emit
npm test           # Vitest unit suite
npm run test:e2e   # build + headless Chromium smoke test
```

The end-to-end smoke test starts a local preview server, launches Microsoft Edge or Google Chrome in headless mode, then checks the workspace, component insertion, undo/redo, Layers, dialogs, board creation and browser errors. It writes a screenshot to `tests/e2e/output/smoke.png`. Use a current Node release with global `fetch` and `WebSocket` support (Node 24 was used here); set `VCWF_BROWSER` to an executable path if Edge and Chrome are installed somewhere else.

### Commands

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

### Repository layout

<details>
<summary><strong>Open the folder map</strong></summary>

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
webpage/               Marketing site published with GitHub Pages
```

</details>

## Documentation

| Guide | What it covers |
| --- | --- |
| [User guide](docs/USER-GUIDE.md) | Templates, components, boards, symbols, prototypes, exports and shortcuts |
| [Architecture](docs/ARCHITECTURE.md) | Process boundaries, renderer structure, state, commands, canvas and recovery |
| [File format](docs/FILE-FORMAT.md) | `.vcwf` schema, coordinate rules and compatibility |
| [Building](docs/BUILDING.md) | Development setup, quality checks, packaging and release artifacts |

---

<p align="center">
  Designed and built by <a href="https://venkateshcreations.github.io/portfolio/"><strong>Venkatesh Ammireddy</strong></a><br>
  <sub>Creative UX Director · AI-Native UX Architect · Design Director</sub>
</p>

<p align="center">
  <sub>MIT licensed · Windows 10 &amp; 11 · v1.0.0</sub>
</p>
