# Version Bt-Y26RC01 {{badge:amber:Release Candidate}}

**Welcome to the first Beta Release Candidate!** This build focuses on stability improvements, critical bug fixes, and major convenience upgrades to the **AssetsPack system**.

## AssetsPacks Improvements

AssetsPacks can now be loaded directly from **`.zip` archives** in addition to unpacked folders.

> [!INFO] Required .zip Structure
> For a `.zip` AssetsPack to load properly, keep the archive structure flat at the root:
> - `pack.json` must be in the root of the archive
> - `assets/` and `data/` folders must also sit directly at the root
> - Do not wrap files inside an extra parent folder inside the `.zip`

## Bug Fixes

- Fixed a rare startup crash when enabled AssetsPacks were loaded.
- **#MCP-003:** Fixed incorrect brush size handling for **Round Brush** where certain sizes (e.g. `20`) jumped to larger sizes (e.g. `31`).
- **#MCP-004:** Fixed inverted HEX color inputs in the **Custom Background Color Window** so Top and Bottom inputs match their respective sky gradient regions.
