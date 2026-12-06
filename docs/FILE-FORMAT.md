# Project File Format

VC-WireFramer projects use the `.vcwf` extension and contain UTF-8 JSON. A project is self-contained: boards, wireframe elements, symbols, prototype links and embedded images all live in the same file. The app never uploads a project or references remote assets.

This document describes format version 1. The canonical TypeScript definitions are in `src/types.ts`; normalization and serialization live in `src/lib/project.ts`.

## Top-level document

```json
{
  "format": "vc-wireframer",
  "version": 1,
  "id": "project_k3n8x2",
  "name": "Checkout flow",
  "createdAt": "2026-01-12T09:30:00.000Z",
  "updatedAt": "2026-01-12T10:15:00.000Z",
  "boards": [],
  "symbols": [],
  "assets": [],
  "startBoardId": "board_checkout"
}
```

| Field | Type | Notes |
| --- | --- | --- |
| `format` | string | Marker written as `vc-wireframer`. Loaders should require this value; the app normalizes it to the current marker on load. |
| `version` | number | Current format is `1`. Files without a version are treated as version 0 and normalized. A value above 1 is rejected as a newer format. |
| `id` | string | Stable project ID. Generated with a `project_` prefix. |
| `name` | string | Display name and default save filename. |
| `createdAt` | ISO 8601 string | Creation timestamp. |
| `updatedAt` | ISO 8601 string | Last-save timestamp maintained by the editor. |
| `boards` | Board[] | At least one board is required. If every board is unreadable, loading fails. |
| `symbols` | SymbolDef[] | Reusable symbol definitions. |
| `assets` | Asset[] | Embedded images. |
| `startBoardId` | string | Board used when prototype preview starts. If it does not match a board, the first board is used. |

Serialization uses `JSON.stringify(project, null, 2)`. Unknown top-level fields are not preserved after a load and save cycle.

## Board

```json
{
  "id": "board_checkout",
  "name": "Checkout",
  "description": "Desktop checkout page",
  "group": "Purchase",
  "width": 1440,
  "height": 900,
  "background": "#ffffff",
  "elements": [],
  "hidden": false
}
```

| Field | Type | Default | Notes |
| --- | --- | --- | --- |
| `id` | string | generated `board_*` | Unique within the project. Duplicate IDs are regenerated on load. |
| `name` | string | `Screen` | Board name shown in the Boards panel. |
| `description` | string | `""` | Free-form description shown in board settings. |
| `group` | string | `""` | Optional grouping label for the Boards panel. |
| `width` | number | `1440` | Minimum accepted value is 64. |
| `height` | number | `900` | Minimum accepted value is 64. |
| `background` | CSS color | `#ffffff` | Board background used on canvas and in exports. |
| `elements` | WFElement[] | `[]` | Root elements. Group children also live in this array. |
| `hidden` | boolean | `false` | Hidden boards are excluded from normal navigation and export. Symbol source boards are normally hidden. |
| `symbolId` | string | omitted | Set on a board that backs a reusable symbol. |

## Element

Every element uses the same base fields. Component-specific data lives in `props`.

```json
{
  "id": "el_7f3a",
  "type": "button",
  "name": "Pay now",
  "x": 960,
  "y": 720,
  "w": 180,
  "h": 48,
  "rotation": 0,
  "opacity": 1,
  "locked": false,
  "hidden": false,
  "fill": "#2b2d33",
  "stroke": "#2b2d33",
  "strokeWidth": 1.5,
  "radius": 6,
  "text": "Pay now",
  "fontSize": 15,
  "fontFamily": "\"Segoe UI Variable\", \"Segoe UI\", system-ui, sans-serif",
  "fontWeight": 600,
  "fontStyle": "normal",
  "textColor": "#ffffff",
  "textAlign": "center",
  "lineHeight": 1.2,
  "letterSpacing": 0,
  "link": null,
  "parentId": null,
  "props": { "icon": "" }
}
```

| Field | Type | Default | Notes |
| --- | --- | --- | --- |
| `id` | string | generated `el_*` | Unique within the board. Duplicate IDs are regenerated on load. |
| `type` | string | `rectangle` | Must be one of the supported element types. Unknown types fall back to `rectangle`. |
| `name` | string | element type | Layer name. |
| `x`, `y` | number | `0` | Position in board coordinates. For group children these are absolute board coordinates, not parent-relative. |
| `w`, `h` | number | `160`, `40` | Minimum accepted value is 1. |
| `rotation` | number | `0` | Degrees. Positive values rotate clockwise in the y-down SVG coordinate system. |
| `opacity` | number | `1` | Clamped to 0 through 1. |
| `locked` | boolean | `false` | Prevents selection and editing on the canvas. |
| `hidden` | boolean | `false` | Hidden elements are not rendered or exported. |
| `fill` | CSS color | `#ffffff` | Fill color. `transparent` is valid. |
| `stroke` | CSS color | `#2b2d33` | Stroke color. |
| `strokeWidth` | number | `1.5` | Clamped to 0 or greater. |
| `radius` | number | `4` | Corner radius. Clamped to 0 or greater. |
| `text` | string | `""` | Text content for text-bearing components. |
| `fontSize` | number | `14` | Clamped to 4 or greater. |
| `fontFamily` | string | wireframe print stack | CSS font-family value. Stored in full, including quotes. |
| `fontWeight` | number | `400` | CSS numeric weight. |
| `fontStyle` | `"normal"` or `"italic"` | `"normal"` | Other values normalize to normal. |
| `textColor` | CSS color | `#2b2d33` | Text color. |
| `textAlign` | `"left"`, `"center"`, `"right"` | `"left"` | Other values normalize to left. |
| `lineHeight` | number | `1.32` | Multiplier. Clamped to 0.6 or greater. |
| `letterSpacing` | number | `0` | Extra spacing in pixels. |
| `link` | ElementLink or null | `null` | Prototype link. |
| `parentId` | string or null | `null` | Set for children of a group. Invalid references are cleared on load. |
| `props` | object | `{}` | Component-specific values. |

### Supported element types

The canonical list is `ELEMENT_TYPES` in `src/types.ts`. It contains 118 registered wireframe components plus the structural `group` and `symbol` types.

```text
text, richText, heading, paragraph, label, link, icon, image, imagePlaceholder,
hline, vline, divider, lines, rectangle, ellipse, triangle, polygon, freeform,
arrow, callout, sticky, speech, thought, annotation, connector, bracket,
commentPin, numberPin, highlight, sectionLabel, navbar, topnav, sidenav,
breadcrumbs, tabs, tabbar, pagination, menu, dropdownMenu, sidebarMenu, toolbar,
linkbar, sitemap, stepper, mobileNav, input, password, search, textarea, checkbox,
radio, radiogroup, toggle, dropdown, multiselect, datepicker, timepicker, slider,
numberInput, fileUpload, formGroup, fieldset, submit, button, secondaryButton,
iconButton, buttonBar, buttonGroup, splitButton, segmentedControl, toggleButton,
loadingButton, browser, desktopWindow, phone, tablet, card, panel, container,
accordion, modal, dialog, popup, drawer, scrollArea, splitter, hLayout, vLayout,
table, dataGrid, list, numberedList, bulletList, chartPlaceholder, barChart,
lineChart, pieChart, progress, rating, statCard, kpiCard, dashboardWidget,
timeline, calendar, dataSummary, video, audio, gallery, thumbnail, avatar, map,
document, phoneStatus, mobileHeader, mobileListItem, mobileCard, mobileForm,
mobileDialog, group, symbol
```

### Links

```json
{ "kind": "board", "target": "board_payment", "label": "Go to payment" }
```

| Field | Type | Notes |
| --- | --- | --- |
| `kind` | `"board"` or `"url"` | Required. |
| `target` | string | A board ID for `board` links, or a URL for `url` links. |
| `label` | string | Optional display label used by the inspector. |

Prototype preview navigates to board targets when the target board exists and is not hidden. URL targets open only when they use `http` or `https` and the user clicks the hotspot. Invalid links are ignored.

### Props

`props` values must be a string, number, boolean or an array of strings. Nested objects and other array shapes are dropped during normalization. Unknown but valid props are preserved.

Conventional structural props:

| Element | Prop | Type | Meaning |
| --- | --- | --- | --- |
| `group` | `childIds` | string[] | IDs of direct children. Children remain in the board `elements` array. |
| `symbol` | `symbolId` | string | ID of the symbol definition to render. |
| `image` | `assetId` | string | Asset used by the image element. |
| `image` | `fit` | `"cover"`, `"contain"` or `"fill"` | Image scaling mode. |

Many wireframe components use newline-separated strings for lists. For example, a navigation bar may store `"items": "Home\nFeatures\nPricing"` and a chart may store `"values": "32,48,26,64"`. Numeric and boolean props control counts, selected indexes, toggles and visibility. The component definition under `src/components/wireframe/` is the authoritative list of props for each type.

## Groups

A group is a normal element with `type: "group"`. Its box defines the group bounds. Child elements stay in the same board's `elements` array with their absolute board coordinates and a `parentId` pointing at the group.

```json
{
  "id": "el_group",
  "type": "group",
  "name": "Search row",
  "x": 80,
  "y": 120,
  "w": 420,
  "h": 48,
  "rotation": 0,
  "opacity": 1,
  "locked": false,
  "hidden": false,
  "fill": "transparent",
  "stroke": "transparent",
  "strokeWidth": 0,
  "radius": 0,
  "text": "",
  "fontSize": 14,
  "fontFamily": "\"Segoe UI Variable\", \"Segoe UI\", system-ui, sans-serif",
  "fontWeight": 400,
  "fontStyle": "normal",
  "textColor": "#2b2d33",
  "textAlign": "left",
  "lineHeight": 1.32,
  "letterSpacing": 0,
  "link": null,
  "parentId": null,
  "props": { "childIds": ["el_search", "el_filter"] }
}
```

On load, group `childIds` are filtered to elements that exist in the same board, and each surviving child's `parentId` is set to the group ID. A group does not nest coordinates: moving or rotating a group updates its children.

## Symbols

A symbol has a definition record and a hidden source board. Instances are elements of type `symbol` that reference the definition.

```json
"symbols": [
  {
    "id": "symbol_card",
    "name": "Product card",
    "boardId": "board_symbol_card",
    "width": 320,
    "height": 220,
    "createdAt": "2026-01-12T09:45:00.000Z"
  }
]
```

```json
{
  "id": "board_symbol_card",
  "name": "Symbol: Product card",
  "description": "",
  "group": "",
  "width": 320,
  "height": 220,
  "background": "#ffffff",
  "elements": [],
  "hidden": true,
  "symbolId": "symbol_card"
}
```

```json
{
  "id": "el_instance",
  "type": "symbol",
  "name": "Product card",
  "x": 80,
  "y": 240,
  "w": 320,
  "h": 220,
  "rotation": 0,
  "opacity": 1,
  "locked": false,
  "hidden": false,
  "fill": "#ffffff",
  "stroke": "#2b2d33",
  "strokeWidth": 1.5,
  "radius": 4,
  "text": "",
  "fontSize": 14,
  "fontFamily": "\"Segoe UI Variable\", \"Segoe UI\", system-ui, sans-serif",
  "fontWeight": 400,
  "fontStyle": "normal",
  "textColor": "#2b2d33",
  "textAlign": "left",
  "lineHeight": 1.32,
  "letterSpacing": 0,
  "link": null,
  "parentId": null,
  "props": { "symbolId": "symbol_card" }
}
```

The renderer scales the source board into the instance box. Source boards are excluded from normal board navigation and board export. `symbol.width` and `symbol.height` record the source dimensions used when placing an instance. A symbol definition whose `boardId` no longer exists is dropped on load.

## Assets

Images are stored as data URLs, so they travel with the project file.

```json
{
  "id": "asset_logo",
  "name": "logo.png",
  "mime": "image/png",
  "dataUrl": "data:image/png;base64,AAAA",
  "width": 512,
  "height": 128,
  "createdAt": "2026-01-12T09:40:00.000Z"
}
```

Assets are accepted only when `dataUrl` begins with `data:image/`. Invalid assets are dropped. Image elements reference an asset through `props.assetId`. Deleting an asset does not delete image elements; the canvas and exports show a missing-image placeholder until the element is removed or another asset is assigned.

The `.vcwf` container embeds image bytes, so large screenshots substantially increase project size. Individual imported images are limited to 40 MB and the project file is limited to 250 MB.

## Complete minimal example

```json
{
  "format": "vc-wireframer",
  "version": 1,
  "id": "project_example",
  "name": "Example",
  "createdAt": "2026-01-12T09:30:00.000Z",
  "updatedAt": "2026-01-12T09:30:00.000Z",
  "boards": [
    {
      "id": "board_screen_1",
      "name": "Screen 1",
      "description": "",
      "group": "",
      "width": 1440,
      "height": 900,
      "background": "#ffffff",
      "elements": [
        {
          "id": "el_title",
          "type": "heading",
          "name": "Heading",
          "x": 80,
          "y": 80,
          "w": 480,
          "h": 56,
          "rotation": 0,
          "opacity": 1,
          "locked": false,
          "hidden": false,
          "fill": "transparent",
          "stroke": "transparent",
          "strokeWidth": 0,
          "radius": 0,
          "text": "Welcome",
          "fontSize": 36,
          "fontFamily": "\"Segoe Print\", \"Comic Sans MS\", \"Bradley Hand\", cursive",
          "fontWeight": 700,
          "fontStyle": "normal",
          "textColor": "#2b2d33",
          "textAlign": "left",
          "lineHeight": 1.2,
          "letterSpacing": 0,
          "link": null,
          "parentId": null,
          "props": { "level": "1" }
        }
      ],
      "hidden": false
    }
  ],
  "symbols": [],
  "assets": [],
  "startBoardId": "board_screen_1"
}
```

## Loading and compatibility rules

The loader is intentionally forgiving so older or hand-edited files remain usable:

- JSON syntax errors and empty board arrays fail with a readable error.
- Versions above 1 are rejected.
- Unknown element types become rectangles.
- Duplicate board, element and asset IDs are regenerated.
- Missing numeric, string and boolean fields receive defaults.
- Numeric ranges are clamped: opacity 0-1, element width/height at least 1, board width/height at least 64, font size at least 4, line height at least 0.6, stroke width and radius at least 0.
- Invalid `parentId` references are cleared.
- Group child IDs are filtered to existing elements in the same board.
- Symbol definitions with missing source boards are dropped.
- Assets that are not image data URLs are dropped.
- `startBoardId` falls back to the first board.
- Unknown top-level fields are discarded on the next save.

Serialization is lossless for all fields shown above but not for unknown extension data. Do not attach private metadata at the top level and expect it to survive an edit and save.

## File handling

- The desktop app reads and writes projects through the Electron main process.
- Save dialogs append `.vcwf` when the chosen filename lacks the extension.
- Project saves use a temporary file and atomic rename.
- Recent projects are stored separately under the app userData folder, not inside the project.
- Recovery snapshots contain the same serialized project plus recovery metadata and are not part of the project format.
