
# Create Own Block

To add a custom block, create a JSON file in the `data/blocks/` folder of your AssetsPack, giving it a name that matches the block's identifier:

`<your_assetspack_name>/data/blocks/<block_name>.json`

**Explanation of placeholders:**
- `<your_assetspack_name>` - the name of your AssetsPack folder.
- `<block_name>` - the block identifier, which will also be used as the JSON filename. **It must not contain spaces.** You can use underscores (`_`) or hyphens (`-`) instead.

**Example path:**

`ExampleAssetsPack/data/blocks/ruby_block.json`

## Block Data and Appearance

The block JSON file allows you to define its basic properties, appearance, textures, and available variants.

### Available Keys

| Key | Description |
| --- | --- |
| `id` | A unique text-based block identifier (namespace) used by the program to recognize the block. It must not contain spaces. |
| `name` | The name of the block displayed in the program, including in the inventory. |
| `visible` | Determines whether the block is visible in the inventory. |
| `pixelated` | Determines whether the texture uses Pixel Perfect mode. Setting this to `false` disables this mode. |
| `categories` | An array of category identifiers to which the block should be assigned. For more information, see the **Categories** section. |
| `texture` | An array of objects defining the block's texture and its individual layers. Allows you to specify properties such as texture path, tinting, transparency, rotation, flipping, and brightness. |
| `variants` | An array of objects defining block variants. Each variant can have its own identifier, name, and texture. For more information, see the **Variants** section. |

### Example JSON File

Below is an example of a block configuration using the available properties, multiple texture layers, and one variant.

    {
        "id": "example_block",
        "name": "Example Block",
        "pixelated": false,
        "categories": [
            "nature",
            "building"
        ],
        "texture": [
            {
                "path": "example_block_layer_top.png",
                "flip": "xy"
            },
            {
                "path": "example_block_layer_middle.png",
                "rotate": 90
            },
            {
                "path": "example_block_layer_colored.png",
                "color": "#ff3b30"
            },
            {
                "path": "example_block_layer_down.png",
                "opacity": 0.8,
                "bright": 1
            }
        ],
        "variants": [
            {
                "id": "example_block_left",
                "name": "Example Block Left",
                "texture": [
                    {
                        "path": "example_block_layer_top.png",
                        "flip": "xy"
                    },
                    {
                        "path": "example_block_layer_middle.png",
                        "rotate": 90
                    },
                    {
                        "path": "example_block_layer_colored.png",
                        "color": "#ff3b30"
                    },
                    {
                        "path": "example_block_layer_down.png",
                        "opacity": 0.8,
                        "bright": 1
                    }
                ]
            }
        ]
    }

### Textures and Their Layers

The `texture` key accepts an array of objects, each representing a single texture layer of the block.

Example layer:

    {
        "path": "example_block_layer_down.png",
        "opacity": 0.8,
        "bright": 1
    }

Individual layers are stacked on top of each other in the order specified in the JSON file. **The lower a layer appears in the code, the lower it will be positioned in the final block texture.** The first layer is placed on top, while the last one is placed at the bottom.

Texture file paths are resolved from the following folder:

`<your_assetspack>/assets/blocks/`

This means that in the `path` key, you only need to provide the texture filename along with its relative path inside this folder, if applicable.

For example, for the `example_block_layer_top.png` texture, the program will load:

`<your_assetspack>/assets/blocks/example_block_layer_top.png`

#### Available Layer Properties

| Key | Description |
| --- | --- |
| `path` | Path to the texture file located in the `assets/blocks/` folder. |
| `flip` | Determines how the texture is flipped. Accepts `X`, `Y`, or `XY`, corresponding to horizontal, vertical, or both-direction flipping. |
| `rotate` | Specifies the texture rotation angle. Allowed values are `0`, `90`, `180`, or `270` degrees. |
| `color` | Specifies the texture tint color. Accepts only HEX values (e.g. `#ff3b30`). If this key is present, the texture layer will be tinted. When this block is selected, the user can change its color using the **UI Block Color** interface. |
| `opacity` | Specifies the texture opacity level. Accepts values from `0` to `1`, where `1` means 100% visibility and `0` means fully transparent. |
| `bright` | Specifies the texture brightness level. Accepts values from `-1` to `1`: `1` means maximum brightness (100%), `0` means no brightness adjustment, and `-1` means maximum darkness (100%). |

All of the above properties are optional. You can use them in any combination depending on the needs of a particular layer.

### Block Variants

A block can also have its own variants, defined using the `variants` key. Each variant can have a separate identifier, name, and its own texture configuration.

For more information about creating and configuring variants, see the **Variants** section of the documentation.
