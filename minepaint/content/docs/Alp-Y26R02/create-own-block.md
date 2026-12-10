# Create Own Block

To add a custom block, create a JSON file in the `data/blocks/` folder of your AssetsPack, giving it a name that matches the block's identifier:

`<your_assetspack_name>/data/blocks/<block_name>.json`

**Explanation of placeholders:**
- `<your_assetspack_name>` – the name of your AssetsPack folder.
- `<block_name>` – the block identifier, which will also be used as the JSON filename. **It must not contain spaces.** You can use underscores (`_`) or hyphens (`-`) instead.

**Example path:**

`ExampleAssetsPack/data/blocks/ruby_block.json`

## Block Data and Appearance

The created block JSON file can contain the following keys, which allow you to define its properties, appearance, and behavior in the program:

| Key | Description |
| --- | --- |
| `id` | A unique text-based block identifier (namespace) used by the program to recognize the block. It must not contain spaces. |
| `name` | The name of the block displayed in the program, including in the inventory. |
| `visible` | Determines whether the block is visible in the inventory. |
| `categories` | An array of category identifiers to which the block should be assigned. |
| `texture` | An array of objects used to configure the block's texture and its layers. Allows you to specify tinting, transparency, rotation, flipping, and texture brightness, among other properties. |
| `variants` | An array of objects defining block variants. Each variant can have its own identifier, name, and texture, supporting all the features available for a standard block texture. |