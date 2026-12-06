# VC-WireFramer User Guide

VC-WireFramer is a wireframing and prototyping studio for desktop and mobile product ideas. This guide covers the complete workflow, from creating a project to exporting a clickable prototype. The application works offline and stores projects in portable `.vcwf` files.

If you only read one section, read [The workspace](#the-workspace), [Build a screen](#build-a-screen) and [Prototype](#prototype).

## Install and start

VC-WireFramer is distributed as a Windows installer or portable executable.

- **Installer**: run `VC-WireFramer-Setup-1.0.0.exe`. It installs the application and registers `.vcwf` files.
- **Portable**: run `VC-WireFramer-1.0.0-portable.exe`. No installation is required.

You can also run from source with `npm install` followed by `npm run dev`. See [BUILDING.md](BUILDING.md).

## First run

When the project is empty, VC-WireFramer opens with a blank board called `Board 1`. You can start drawing immediately, or create a project from a template.

Templates are available from **File > New from Template** and from the empty-project screen:

| Template | Use it for |
| --- | --- |
| Blank | A single empty desktop board |
| Prototype flow | Several connected screens for a quick clickable flow |
| Mobile app | Phone-sized screens for an app concept |
| SaaS landing | A desktop marketing page with common sections |
| Dashboard | A data-heavy application screen |
| Product page | An e-commerce detail page |
| Brainstorm | A large canvas with sticky-note style material |

Creating from a template replaces the current project. Save existing work first.

## The workspace

The window has five main areas:

1. **Title bar**: project name, save state, search and the app menus.
2. **Toolbar**: drawing tools, undo/redo, alignment, grouping, symbols and prototype controls.
3. **Left sidebar**: Components, Boards and Assets.
4. **Canvas**: the current board and its elements.
5. **Inspector**: Properties and Layers, plus board settings.

Each side panel can be collapsed from its header or from the **View** menu.

### Menus

- **File**: new project, new from template, open, recent projects, save, save as, import images, export, quick PNG export and exit.
- **Edit**: undo, redo, cut, copy, paste, duplicate, delete, select all, group, ungroup, lock, hide, z-order and selection tools.
- **Board**: add, duplicate, delete and board settings.
- **Arrange**: align, distribute, group, ungroup and reorder.
- **Symbol**: create a symbol from the selection, detach an instance.
- **View**: zoom, panels, theme and the command palette.
- **Help**: user guide, keyboard shortcuts, app data folder and About.

The custom title bar menus and the native application menu expose the same actions. Keyboard shortcuts work from either menu.

## Navigation and zoom

- Scroll to pan the canvas.
- Hold **Space** and drag, or choose the Hand tool (`H`), to pan.
- **Ctrl+0** fits the current board in the viewport.
- **Ctrl+1** sets 100% zoom.
- **Ctrl+=** and **Ctrl+-** zoom in and out.
- **Ctrl+I** zooms to the selection.
- Zoom controls in the status bar show the current percentage.

The canvas has a dotted background, an optional grid and snap guides. Grid and snap settings are in the status bar and the Properties panel when no element is selected.

## Boards

A board is one screen or canvas. Boards can be desktop, laptop, phone, tablet, square, slide or custom sized. A project can contain any number of boards.

### Create a board

Use **Board > Add Board** or the plus button next to the Boards heading. New boards start with a default desktop size and open Board settings immediately so you can choose a preset. **Ctrl+N** creates a new project instead.

### Rename, duplicate and delete

- Rename a board in **Board settings**.
- Duplicate a board to create a copy of every element.
- Delete removes the board and its elements. Links to that board become missing links and are flagged in the prototype flow.

### Reorder boards

Drag boards in the Boards panel to change their order. The order appears in the export dialog and in the flow map.

### Board settings

Open **Board settings** from the Boards panel gear or **Board > Board Settings**. You can change:

- name and description
- size preset or custom width and height (120 to 8000 px)
- board background color
- screen group
- which board starts the prototype

The start board is marked with a star in the Boards panel.

## Build a screen

### Add components

The Components panel contains 118 wireframe components grouped by category:

- **Basic**: shapes, text, headings and placeholders
- **Navigation**: header, navigation bars, breadcrumbs, tabs, sidebars
- **Forms**: inputs, selects, checkboxes, radios, toggles, sliders and validation states
- **Buttons**: primary, secondary, ghost, icon and button groups
- **Layout**: columns, cards, containers, dividers and spacing helpers
- **Data**: tables, lists, stats, charts, calendars and timeline blocks
- **Media**: images, video, audio, maps and galleries
- **Mobile**: status bars, app bars, tab bars, sheets and phone frames
- **Markup**: annotation, sticky notes and sketch-style emphasis
- **Symbols**: your reusable symbols

Click a component to insert it in the center of the board, or drag it onto the canvas to place it precisely. Use the search field to filter by name or category. Components are editable wireframes, not locked images.

### Draw shapes and text

Use the toolbar or keys:

- `V` Select
- `H` Hand
- `R` Rectangle
- `O` Ellipse
- `L` Line
- `A` Arrow
- `T` Text

With a drawing tool active, drag on the board to create the shape. New text can be typed immediately or edited later.

### Select

- Click an element to select it.
- **Shift+click** adds or removes an element from the selection.
- Drag on empty canvas to marquee-select.
- **Ctrl+A** selects every visible element on the board.
- Double-click or press **Enter** or **F2** to edit text.
- **Esc** clears selection or cancels the current creation gesture.
- Locked elements cannot be selected by clicking the canvas; select them in the Layers panel.

### Move and resize

- Drag a selected element to move it.
- Drag one of the eight handles to resize.
- Hold **Shift** while moving to constrain the drag to one axis.
- Use arrow keys to nudge by 1 px and **Shift+arrow** to nudge by 10 px.
- Rotate from the Properties panel or use the rotation field.

Elements snap to the board edges, to other elements and to the grid. Snap guides appear while dragging.

### Organize

- **Align** buttons align two or more selected elements left, center, right, top, middle or bottom.
- **Distribute** spaces three or more elements evenly horizontally or vertically.
- **Ctrl+G** groups and **Ctrl+Shift+G** ungroups.
- **Ctrl+]** and **Ctrl+[** move elements up and down in z-order.
- **Ctrl+Shift+]** and **Ctrl+Shift+[** move directly to front or back.
- **Ctrl+L** locks or unlocks the selection.
- **Shift+Delete** hides or shows the selection. Hidden elements remain in Layers.
- Duplicate with **Ctrl+D**. Copies are offset slightly and selected.

Groups move, resize and duplicate as one element, and resizing a group scales its children with it. Double-clicking a grouped element selects the deepest child under the pointer; use the Layers panel to select the group itself or any child.

### Layers

The **Layers** tab shows the board tree. Top-most elements appear first.

- Click a row to select the element.
- Shift-click for multi-select.
- Drag a row onto another row to nest it. Drag above or below a row to reorder.
- Use the eye and lock controls to hide or lock an element.
- Rename elements from the row's name field or the Properties panel.
- Group rows are expandable. Hidden source boards for symbols are not listed as normal boards.

If a drag would create an invalid hierarchy, the drop target is rejected and the layer stays where it was.

## Inspector

The Properties tab changes with the selection.

### With no selection

The board section shows:

- board dimensions and background
- grid size
- snap to grid and snap to objects
- prototype start settings

### With one or more elements

Common properties include position, size, rotation, opacity, fill, stroke, stroke width, corner radius, shadow and name. Text elements add font family, size, weight, line height, alignment, color and letter spacing.

Prototype properties appear for elements that can be clicked: the target board or URL, transition and open-in-new-window behavior. See [Prototype](#prototype).

Symbol instances show their source symbol name and a **Detach** action.

For multiple selections, shared values are editable and mixed values show a placeholder. Some properties apply only to one element at a time.

## Text editing

- Double-click a text element, or select it and press **Enter** or **F2**.
- Press **Esc** to finish editing.
- Press **Shift+Enter** for a new line.
- Text boxes wrap to their width. Use the Properties panel to resize the box or change auto-height behavior.
- The text tool creates a new text element on the board.

Text is rendered with the installed sans-serif font stack and stays editable in the project file.

## Components and images

### Import images

Use **File > Import Images**, the Assets panel import button, or drop image files onto the canvas. Supported formats include PNG, JPEG, SVG, WebP and GIF. Images are embedded into the project as data URLs, so moving or deleting the original file does not break the project.

Imported images become elements on the current board. You can move, resize, rotate and restyle them like other elements.

### Assets panel

The Assets tab lists every embedded image with its name and preview. Click an asset to insert another copy at the center of the board. The trash button removes an asset after confirmation; elements that used it remain in place and show a missing-image placeholder. Remove those elements separately if needed.

## Symbols

Symbols are reusable groups of elements, like a component in a design tool.

### Create a symbol

1. Select one or more elements.
2. Choose **Symbol > Create Symbol** or the symbol button in the toolbar.
3. The selection is replaced by an instance, and a hidden source board is created.
4. The new symbol appears under **Symbols** in the Components panel.

The source board is hidden from the Boards panel and from exports. To edit it, select an instance on the canvas and choose **Edit source** in **Properties > Symbol**. The hidden board opens in the canvas. Changes to the source update every instance.

Instances can be resized, rotated and moved. Text inside a symbol is not individually editable from the instance in this version; edit the source symbol instead.

### Insert and detach

- Click **Place** next to a symbol in the Components panel to insert it at the center of the current board.
- Choose **Symbol > Detach** or use the Detach button in **Properties > Symbol** to turn a selected instance into ordinary editable elements.
- Use **File > Save** after editing a source symbol. The project file stores both the source board and every instance.

## Prototype

Prototype links turn boards into a clickable flow.

### Add a link

1. Select one element. Groups and symbols can be linked as a whole.
2. Open **Properties > Prototype link**.
3. Choose **Go to board** and select a target, or choose **Open URL** and enter an `https://` or `http://` address.
4. Use **Remove link** to clear it.

Links are stored in the element and copied with it. Links to boards that no longer exist are shown as missing in the flow map.

### Start the prototype

Press **Ctrl+P**, choose **View > Preview**, or click the play button in the toolbar or status bar. The prototype opens on the project's start board. If no start board is set, the current board is used.

- Click a linked element to navigate.
- The prototype bar shows the current board and provides Back, Forward, Restart and Exit.
- **Esc** exits the prototype.
- External links open in the default browser. Internal links stay inside the app.
- Editing is disabled while previewing.

### Flow map

Open **Prototype > Flow** from the menu or use the flow button in the toolbar. The flow dialog shows every visible board, its thumbnail, start marker and link counts. External links and missing targets are marked separately. Click a board to open it.

## Save, open and recover

### Save

- **Ctrl+S** saves the current project.
- **Ctrl+Shift+S** saves a copy under a new name.
- New projects need a file name on first save.
- The title bar shows the project name and an unsaved indicator.

Projects are JSON with the `.vcwf` extension. Save them to a local folder, a network drive or a synced folder. VC-WireFramer itself never sends the file anywhere.

### Open

- **Ctrl+O** opens a file picker.
- **File > Recent** reopens recently used projects.
- Double-click a `.vcwf` file in Explorer once the installer has registered the file type.
- VC-WireFramer asks before discarding unsaved changes.

### Recovery

While a project has unsaved changes, a recovery snapshot is written every 15 seconds to the app data folder. If the app closes unexpectedly, the next start offers to recover the latest snapshot. Recovery is best effort.

### Close

If there are unsaved changes, the close prompt asks whether to save. Choose **Save and close** or **Cancel**; this prompt does not offer a discard button. To discard intentionally, use **File > Close Project** first and confirm **Discard changes**, then close the window. If saving fails, the window stays open so work is not lost.

## Export

Open **Export** with **Ctrl+E** or **File > Export**. Quick export with **Ctrl+Shift+E** writes the current board as a 2x PNG.

### Formats

| Format | Best for | Options |
| --- | --- | --- |
| PNG | Screenshots, documentation, slides | 1x to 4x resolution, optional board background |
| SVG | Editable vector output and Figma-style handoff | Optional board background |
| PDF | Review documents and handoff | Raster page sized to the board, at the selected 1x to 4x scale |
| Project | Sharing or archiving an editable copy | Complete project, including symbols and images |

Choose one or more visible boards. The dialog supports **Select all** and **Current only**. Each selected board is written as its own file.

The project format always includes every board, symbol and embedded image. It is the best backup format.

### Export tips

- PNG at 2x is a good default for documentation; 3x or 4x for high-density displays.
- SVG keeps shapes and editable text for further work in vector tools.
- PDF is useful for stakeholder review but is not intended for print production.
- Hidden symbol source boards are never exported as separate boards.

## Themes and accessibility

Choose **Light**, **Dark** or **System** from **View > Theme** or the title bar theme button. The app follows the operating system theme when set to System.

Accessibility features include:

- keyboard navigation for menus and most controls
- visible focus rings
- ARIA labels on icon-only buttons
- reduced-motion support where the operating system requests it
- theme tokens designed for readable contrast in both light and dark modes

The canvas is an SVG workspace. Screen readers can announce board names through labels, but direct editing of canvas geometry is primarily pointer-based.

## Keyboard shortcuts

### Tools

| Key | Tool |
| --- | --- |
| `V` | Select |
| `H` | Hand / pan |
| `R` | Rectangle |
| `O` | Ellipse |
| `L` | Line |
| `A` | Arrow |
| `T` | Text |

### File

| Shortcut | Action |
| --- | --- |
| `Ctrl+N` | New project |
| `Ctrl+Shift+N` | New project from template |
| `Ctrl+O` | Open |
| `Ctrl+S` | Save |
| `Ctrl+Shift+S` | Save as |
| `Ctrl+E` | Export dialog |
| `Ctrl+Shift+E` | Quick PNG export of current board |
| `Ctrl+P` | Preview prototype |
| `Alt+F4` | Close the window |

### Edit

| Shortcut | Action |
| --- | --- |
| `Ctrl+Z` | Undo |
| `Ctrl+Shift+Z` or `Ctrl+Y` | Redo |
| `Ctrl+X` / `Ctrl+C` / `Ctrl+V` | Cut / copy / paste |
| `Ctrl+D` | Duplicate |
| `Ctrl+A` | Select all |
| `Delete` or `Backspace` | Delete selection |
| `Shift+Delete` | Hide or show selection |
| `Ctrl+G` / `Ctrl+Shift+G` | Group / ungroup |
| `Ctrl+L` | Lock or unlock |
| `Ctrl+]` / `Ctrl+[` | Bring forward / send backward |
| `Ctrl+Shift+]` / `Ctrl+Shift+[` | Bring to front / send to back |
| `Ctrl+I` | Zoom to selection |
| `Enter` or `F2` | Edit selected text |
| Arrow keys | Nudge 1 px |
| `Shift+Arrow` | Nudge 10 px |

### View

| Shortcut | Action |
| --- | --- |
| `Ctrl+0` | Fit board |
| `Ctrl+1` | Zoom to 100% |
| `Ctrl+=` / `Ctrl+-` | Zoom in / out |
| `Esc` | Clear selection, close dialog or exit prototype |
| `?` | Keyboard shortcuts |

Shortcuts are ignored while typing in an input, text area or editable text.

## Limits and compatibility

- Maximum board size is 8000 x 8000; minimum is 120 x 120.
- Element sizes have small minimums to keep them selectable.
- Very large projects with hundreds of boards or large images can be slower to save and export. Split huge initiatives into multiple files.
- The project format is versioned. This version reads format version 1; files written by newer versions may contain properties or versions that it cannot open correctly.
- There is no collaboration, cloud sync or version history beyond the local undo stack and recovery snapshots.
- The app is not a pixel-perfect design tool. It deliberately uses wireframe typography and simplified components.

## Troubleshooting

### The app opens to a blank project

The previous project may have been closed without saving, or the app data folder was cleared. Check **File > Recent** and the latest recovery prompt. If recovery was dismissed, snapshots remain in the app data folder.

### A project will not open

Confirm the file extension is `.vcwf` and that the file contains JSON. If it was edited by hand, a missing or invalid `format` or `version` field will be rejected. Restore a backup or the last export.

### Images are missing

Images are embedded in the project. If an image appears broken, the project file was probably edited or truncated. Reimport the image.

### A prototype link does nothing

Check that the element is selected and that the link target still exists. Missing targets are listed in the flow map. External links must start with `http://` or `https://`.

### The window will not close

There are unsaved changes. Choose Save and close or Discard in the close dialog. If saving fails, fix the folder permissions or choose another location with Save As.

### Reset local settings

Settings and recovery snapshots live in the app data folder. Open it from **Help > Open App Data Folder**. Close the app before removing files. Removing the folder resets theme and panel preferences. Project files elsewhere are not affected.

### Report a problem

This is a local application and does not include an automatic report tool. Collect the project file, the steps to reproduce, the app version from **Help > About** and the contents of the app data folder's logs if present.

Copyright (c) 2026 Venkatesh Ammireddy. See the [README](../README.md) and [LICENSE](../LICENSE).
