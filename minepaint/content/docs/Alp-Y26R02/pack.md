# Pack File (`pack.json`)

The `pack.json` file serves as the manifest for your AssetsPack — it tells MinePaint that the folder or `.zip` archive is a valid **AssetsPack**. Without this file at the root, the pack will not be detected.

---

## Keys in `pack.json`

| Key | Required | Description |
| --- | --- | --- |
| `name` | **Yes** | Defines the display name of the AssetsPack used by MinePaint to identify it. |
| `description` | Optional | Adds a short description of the pack (contents, author, or purpose). |
| `version` | Optional | Specifies the version string of the AssetsPack. |

---

## Example `pack.json`

```json
{
  "name": "VanillaAssetsPack",
  "description": "Default MinePaint resources as an AssetsPack | Author: QozaWorks",
  "version": "Alp-Y26R02"
}
```

In this example:
- **name:** `VanillaAssetsPack`
- **description:** `Default MinePaint resources as an AssetsPack | Author: QozaWorks`
- **version:** `Alp-Y26R02`
