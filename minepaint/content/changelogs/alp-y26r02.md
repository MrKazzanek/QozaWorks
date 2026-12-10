# Version Alp-Y26R02 {{badge:red:Alpha}}

**Final Alpha Update!** This release concludes the Alpha stage of MinePaint and introduces brush shapes, an Object Management Window, Grid & Rulers, Save As, DiaxUI v1.1, and the experimental AssetsPacks customization system.

## End of Alpha Stage

This marks the final Alpha milestone before Beta Release Candidates begin, leading directly into **Bt-Y26R01**.

## DiaxUI v1.1

- Visual refinements and consistency upgrades across the UI.
- Updated **Resize Window** layout and **Custom Background Color Window** with integrated color picker palettes.
- **Inventory Redesign:** Categories moved vertically to the left sidebar, block grid on the right, improved search bar, and refreshed close button.

## Object Management & Improvements

- New dedicated window for managing **Sun** and **Moon** objects via [[Right Mouse Button]] while in placement mode.
- Adjust object **scale** (`0.3` to `6.0`), **opacity** (`0%` to `100%`), and **Moon phase** directly from the modal.
- Added full transparency support for placed celestial objects.

## Brush Shapes

Added brush shape selection inside the **Size & Shape** panel for **Pen** and **Eraser**:

| Brush Type | Behavior |
| --- | --- |
| **Square Brush** (Default) | Supports every size from `1` to `64` |
| **Round Brush** | Circular strokes from `1` to `64` (auto-snaps unsupported values) |

## Usability & Canvas Saving

- Confirmation dialog when clearing the canvas to prevent accidental work loss.
- **Reset** button in Resize window restoring the default `46×25` size.
- **Minimize** window button in header controls.
- **Grid (`#`)** toggle and **Rulers (`R`)** toggle (Off / 5-block spaced / 1-block precise), persisted across sessions and excluded from `.png` exports.
- Added **Save As** ([[Ctrl]] + [[Shift]] + [[S]]) alongside overwrite **Save** ([[Ctrl]] + [[S]]).

## New Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| [[Ctrl]] + [[Shift]] + [[P]] | Open screenshots folder |
| [[Ctrl]] + [[Shift]] + [[=]] | Increase brush size |
| [[Ctrl]] + [[=]] | Reset brush size to `1` |
| [[Ctrl]] + [[-]] | Decrease brush size |
| [[Ctrl]] + [[Shift]] + [[S]] | Save canvas as a new file |

## New Blocks

- Tall Grass (2 blockstates), Vines, Dark Oak Log (3 blockstates) & Leaves
- Smooth Basalt, Moss Block & Carpet, Pale Moss Block & Carpet (3 blockstates)
- All Overworld & Deepslate Ores, Raw Copper / Raw Gold / Raw Iron blocks
- Lava (2 blockstates), Prismarine, Magma Block
- Amethyst Block, Budding Amethyst, Small/Medium/Large Amethyst Buds, and Amethyst Cluster

## Experimental: AssetsPacks

- Custom packs supporting block/object/weather texture replacement, adding/editing/removing blocks & categories, and reordering inventory items.
- New **AssetsPack Manager** (`AP` button) with enable/disable checkboxes, priority ordering, **Refresh List**, and **Open Folder**.
- See the [AssetsPacks Documentation](docs.html?v=Alp-Y26R02&page=overview) to get started.

## Technical & Bug Fixes

- Textures larger than `16×16px` are automatically scaled down.
- Added `visible` flag for blocks and categories.
- Settings persisted in `user_settings.cfg`; active packs persisted in `assets_packs_config.json`.
- **#MCP-001:** Fixed Inventory button scaling when Variants button is visible.
- **#MCP-002:** Fixed incorrect positioning of the Objects panel.
