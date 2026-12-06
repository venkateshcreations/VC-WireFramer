# Architecture

VC-WireFramer is a local-first Electron desktop application. One renderer process contains the entire editor, while a small Electron main process owns windows, native dialogs, filesystem access, recovery snapshots and desktop integration. There is no server, account system or network dependency.

## System map

```text
┌─────────────────────────────────────────────────────────────┐
│ Electron main process - electron/main.cjs                   │
│ window lifecycle, native menus, file dialogs, project I/O,  │
│ image import, exports, recent projects, recovery, shell     │
└───────────────────────────┬─────────────────────────────────┘
                            │ IPC (contextBridge, validated)
┌───────────────────────────▼─────────────────────────────────┐
│ Preload - electron/preload.cjs                              │
│ window.wireframer: typed, allow-listed desktop API          │
└───────────────────────────┬─────────────────────────────────┘
                            │ no Node.js in the renderer
┌───────────────────────────▼─────────────────────────────────┐
│ Renderer - src/                                             │
│ React 19 shell, Zustand stores, SVG canvas, component       │
│ registry, prototype runner, exporters, recovery scheduler   │
└───────────────────────────┬─────────────────────────────────┘
                            │
              local `.vcwf` files and app userData
```

## Process boundaries

### Main process

`electron/main.cjs` is the only code with unrestricted filesystem and operating-system access. It is responsible for:

- creating the frameless 1540 x 960 window and loading either the Vite development server or `dist/index.html`
- single-instance behavior, file-association paths and the native application menu
- native open, save, directory and image dialogs
- reading and writing project files, export files and recovery records
- recent-project metadata in `settings.json`
- external URL validation and opening
- app metadata used by the About dialog

The window uses `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` and `webSecurity: true`. The renderer never receives `require`, `process` or direct filesystem access.

Project files are limited to 250 MB and imported images to 40 MB. The main process requires a trusted sender for every IPC handler and validates project and image paths before reading. Settings and recovery records are written through a temporary file and atomic rename. Project saves use the same atomic text-write helper so an interrupted write does not leave a truncated `.vcwf` file.

External navigation is blocked. `shell:open-external` accepts only `http` and `https` URLs. A second app launch forwards the requested `.vcwf` path to the existing window instead of starting another editor.

### Preload bridge

`electron/preload.cjs` exposes a narrow API on `window.wireframer`. The renderer-side types live in `src/wireframer.d.ts`.

| Namespace | Purpose |
| --- | --- |
| `platform` | Host platform string |
| `window` | Minimize, maximize, close, force close, maximize state and close-request subscription |
| `project` | Project open dialog, read and save |
| `recent` | List, add and clear recent projects |
| `recovery` | Write, list, read and clear interrupted-session snapshots |
| `image` | Image picker, file-path read and `webUtils.getPathForFile` lookup |
| `exports` | Save one file, choose a directory and write into that directory |
| `clipboard` | Text and image clipboard access |
| `shell` | Open an external URL or the app-data folder |
| `app` | Version, platform and userData information |
| `events` | Native menu actions and files opened by the operating system |

The renderer accesses this bridge through `src/lib/desktop.ts`. When the app runs in a plain browser for testing, that module returns `null` and the renderer falls back to file inputs, downloads and the browser clipboard.

### Content security policy

`index.html` sets a restrictive CSP: scripts are self-only, images may use data and blob URLs, objects and forms are disabled, and the only network origins allowed are the local Vite development server and its WebSocket. Production assets are relative (`base: './'`), so the built renderer works when loaded from `file://`.

## Renderer structure

```text
src/
  main.tsx                 bootstraps the blank project and React root
  App.tsx                  shell, shortcuts, recovery, close handshake
  components/
    layout/                title bar, toolbar, sidebars, status bar, resizers
    inspector/             Properties, Prototype and Flow panels
    sidebar/               Components, Boards, Layers and Assets panels
    board/                 SVG board renderer
    dialogs/               new project, settings, export, guide, flow
    ui/                    buttons, fields, toasts and shared controls
    wireframe/             component definitions and SVG renderers
  canvas/                  canvas interaction, text overlay, prototype bar
  export/                  SVG, PNG, PDF and project export
  hooks/                   command map, menu handling, project lifecycle
  lib/                     model helpers, geometry, snapping, clipboard, prototype
  stores/                  Zustand editor and UI stores
  templates/               starter projects
```

`App.tsx` composes the title bar, toolbar, left sidebar, canvas, inspector, status bar, dialog host, toast host and panel resizers. It also owns the global keyboard map, autosave interval, startup recovery check, native menu subscription and the window close handshake.

### State

There are two persistent stores and one transient pointer store.

- `src/stores/editor.ts` owns the document: `project`, current `boardId`, `selection`, active tool, text editing id, prototype state, undo/redo stacks, dirty state and file path. Document mutations go through this store.
- `src/stores/ui.ts` owns interface state: theme, zoom, pan, grid, panel sizes and visibility, inspector tab, dialogs, confirmations and toasts. Selected preferences are persisted with Zustand `persist`.
- `usePointerStore` holds the pointer position for the status bar and is deliberately separate so pointer movement does not re-render the whole editor.

Selectors that return a new array or object must use `useShallow`; returning an unstable object directly previously caused React error #185.

### Commands and input

`src/hooks/useCommands.ts` is the shared command layer for toolbar buttons, menus, shortcuts and dialogs. `App.tsx` maps keyboard events to those commands and ignores typing targets so text fields keep normal behavior.

Canvas input is handled in `src/canvas/CanvasStage.tsx` with pointer capture and a drag-state machine:

- `pan` for the hand tool, middle mouse button, space-drag or scroll
- `move` for selected elements
- `resize` for the eight selection handles
- `marquee` for empty-canvas selection
- `create` for rectangle, ellipse, line, arrow and text tools

Element hit testing lives in `src/lib/operations.ts`. Geometry, coordinate conversion, resizing and selection bounds live in `src/lib/geometry.ts`. Snapping lives in `src/lib/snapping.ts` and snaps to object edges or centers and to the grid, with guides drawn in board coordinates.

Moves and resizes call `beginEdit()`, update the board live during the drag, then call `endEdit()` on pointer release. Cancelling or starting another transaction aborts the pending snapshot. A completed transaction pushes an `EditorSnapshot { project, boardId, selection }` onto a history stack capped at 120 entries.

Text editing uses `TextEditorOverlay` positioned over the selected element. The board renderer hides the underlying text while the overlay is active. Pressing Escape or clicking elsewhere commits or closes the editor through the store.

Element clipboard data is encoded as JSON in a custom `VC-WF-CLIPBOARD:1:` text payload. Pasted elements receive new IDs, preserve links and copy only the image assets they reference.

### Rendering

`src/components/board/BoardSvg.tsx` is the single renderer for both the live canvas and exports. It renders:

- board background and clip
- root elements in board-array order
- groups by resolving `props.childIds`
- symbol instances by scaling the hidden source board into the instance bounds
- image elements from embedded asset data URLs
- component elements through `COMPONENT_MAP`

Wireframe components are defined with `defineComponent` in `src/components/wireframe/*.tsx`. Each definition supplies its type, name, category, keywords, default size, editable fields, factory and SVG renderer. `registry.ts` builds the lookup maps and category lists used by the Components panel, templates and renderer. Styling uses CSS variables in `src/styles.css`, so the same SVG adapts to light, dark and system themes.

No HTML component tree is used inside a board. This keeps interaction bounds, snapping, export and prototype hotspots in one coordinate system.

### Prototype mode

Prototype state is part of the editor store. Starting preview chooses `project.startBoardId` when it points to a visible board, otherwise the first visible board. In preview mode the canvas renders clickable transparent hotspots for elements with links. Board links navigate inside the prototype and maintain back/forward history. URL links open through the main process after `http/https` validation. `Escape` or the prototype bar exits preview.

The flow dialog builds a graph from board links. Hidden boards are excluded from normal board navigation and export.

### Persistence and recovery

`src/hooks/useProjectFiles.ts` and `useCommands.ts` coordinate the project lifecycle:

1. New project: choose a template, confirm unsaved changes, load the template and clear the file path.
2. Open: native dialog or passed file path, size check, JSON parse, normalization and board selection.
3. Save: serialize with `JSON.stringify(project, null, 2)`, write through the preload bridge and update recent projects.
4. Save As: always show the save dialog.
5. Close Project: confirm and reset to a blank template.

`src/lib/project.ts` creates, normalizes, serializes and deserializes projects. Normalization supplies defaults for missing fields, rejects newer top-level versions, repairs duplicate IDs and broken parent/group references, filters invalid symbols and assets, and falls back to the first board when `startBoardId` is invalid.

While the editor is dirty, `App.tsx` writes a recovery snapshot every 15 seconds. On startup it checks the newest recovery record and offers to restore it. Recovery is best effort and is separate from the project file. The window close event is intercepted by the main process; the renderer either force-closes a clean project or shows the save-before-close confirmation.

### Export pipeline

`src/export/exporters.tsx` renders each selected visible board to SVG through `BoardSvg` and React's server renderer.

- SVG: writes the SVG markup directly.
- PNG: loads the SVG into an image, draws it onto a canvas at 1x to 4x, then writes the PNG bytes.
- PDF: rasterizes the same SVG to PNG and embeds that image in a jsPDF page sized to the board. PDF output is therefore raster, not vector.
- Project: serializes the complete `.vcwf` document through the project save path.

Multiple selected boards are written as separately named files into a user-selected folder, prefixed with their order. Hidden boards are never exported as independent boards.

## Security and privacy

- No analytics, telemetry, remote fonts, CDNs, accounts or cloud storage.
- All project content, including images, stays inside the `.vcwf` file.
- The renderer has no direct filesystem or shell access.
- IPC handlers validate the sender and their payload shape.
- Project and image reads are size-limited; recovery IDs are sanitized before path construction.
- External links require an explicit user-created `http/https` link and a click in prototype preview.
- Imported assets are stored as image data URLs; project normalization rejects non-image data URLs.

## Testing and delivery

- `npm run typecheck` runs TypeScript with no emit.
- `npm test` runs Vitest in jsdom against unit tests for project normalization, geometry, snapping, operations and clipboard behavior.
- `npm run test:e2e` builds the renderer, starts Vite preview, launches Edge or Chrome headless, drives the UI over the Chrome DevTools Protocol and writes `tests/e2e/output/smoke.png`.
- `npm run build` produces the relative-path renderer bundle in `dist/`.
- `npm run dist:dir` produces an unpacked x64 Windows app.
- `npm run dist` produces the NSIS installer and portable executable configured in `package.json`.

See [FILE-FORMAT.md](FILE-FORMAT.md) for the project schema and [BUILDING.md](BUILDING.md) for the full development and packaging workflow.

## Extension points

### Add a wireframe component

1. Create or edit a definition file under `src/components/wireframe/`.
2. Call `defineComponent` with a unique type, metadata, default size, fields and SVG renderer.
3. Add the type to `ELEMENT_TYPES` in `src/types.ts`.
4. Import the definition file from `registry.ts` so it is registered.
5. Add or update unit coverage where the component has non-trivial behavior.

### Add a dialog

1. Add the dialog name to `DialogKind` in `src/stores/ui.ts`.
2. Create the dialog under `src/components/dialogs/`.
3. Render it from `DialogHost.tsx`.
4. Open it with `useUiStore.getState().openDialog(...)`.

### Add a desktop capability

1. Add an IPC handler in `electron/main.cjs` with sender and payload validation.
2. Expose it from `electron/preload.cjs`.
3. Add the renderer type in `src/wireframer.d.ts`.
4. Add a browser fallback or guard in `src/lib/desktop.ts` when appropriate.
5. Use it from a hook or store action, not directly from presentational components.
