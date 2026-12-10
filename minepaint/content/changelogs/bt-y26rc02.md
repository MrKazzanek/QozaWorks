# Version Bt-Y26RC02 {{badge:amber:Release Candidate}}

**This is the second Release Candidate for the first Beta version.** If no critical issues are found before April 2, 2026, this build becomes the first official Beta release of MinePaint.

This update focuses primarily on **AssetsPack bug fixes** while refreshing the manager interface with **DiaxUI v1.2**.

## DiaxUI v1.2

- Redesigned **AssetsPack tiles** inside the AssetsPack Manager.
- Metadata is now arranged in a **vertical stacked layout** instead of inline.
- AssetsPack `version` is highlighted in yellow for quick scanning.
- Long text values (`name`, `description`, `version`) are automatically truncated with `...` and display their full value via **hover tooltips**.

## Bug Fixes

- Fixed an issue where AssetsPack metadata could contain unintended newline characters (`\r`, `\n`).
- Fixed a horizontal scrollbar appearing when AssetsPack metadata strings were long.
- Fixed the object settings panel displaying the built-in default texture instead of an active AssetsPack texture.
- **Object Scaling Fix:** Textures smaller or larger than `16×16px` previously caused incorrect scaling; textures are now normalized to `16×16px`.
- **Weather Rendering Fix:** Weather textures are now normalized to `64×256px` to eliminate visual glitches on the canvas.
- Fixed the **Hotbar** not refreshing block textures after clicking **Refresh List** in the AssetsPack Manager.
