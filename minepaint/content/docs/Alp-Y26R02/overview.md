# Overview

**AssetsPacks** are special resource packs for MinePaint that allow modification of the visual and structural content of the workspace without changing the application's core functionality. They work similarly to resource packs in **Minecraft**, allowing you to customize textures, blocks, and categories.

## What You Can Do with AssetsPacks

- Change textures of existing blocks, objects, and weather overlays.
- Add new blocks, blockstates, and categories to expand MinePaint's content.
- Edit existing blocks, blockstates, and categories (properties, textures, or visibility).
- Rearrange blocks and categories in the inventory to suit your workflow.
- Remove or hide blocks and categories that are unnecessary.

## What Cannot Be Done

- You cannot modify core program functionality or add new drawing tools.
- You cannot create custom runtime scripts or mechanics.

## Installing AssetsPacks

:::tabs
@tab Via AssetsPack Manager
1. Click the **AP** button inside MinePaint to open the AssetsPack Manager.
2. View available and enabled packs in the list.
3. Click **Open Folder** to open your local packs directory and copy your pack folder or `.zip` archive inside.
4. Click **Refresh List** to scan and load the new AssetsPack.
5. Multiple packs can be enabled simultaneously.

@tab Direct Folder Placement
Copy your pack folder or flat `.zip` archive directly into:

```text
C:\Users\User\AppData\Roaming\Godot\app_userdata\MinePaint\assets_packs
```

Then open the **AP** manager and click **Refresh List**.
:::

## Activating Packs and Priority

- Check the checkbox next to a pack in the AssetsPack Manager to enable it (enabled packs highlight in green).
- Use the **Up / Down** arrow buttons to adjust pack load order.
- **Pack Priority:** Packs higher in the list take precedence when two packs modify the same block, object, or weather texture.

> [!TIP] Explore Ready-Made Packs
> Looking for themes or extra blocks? Browse official and community packs in the [AssetsHub](assetshub.html).
