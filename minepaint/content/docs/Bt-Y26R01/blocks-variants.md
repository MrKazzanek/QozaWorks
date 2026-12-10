
# Block Variants

Variants allow you to create different versions of the same block. Each variant can have its own identifier, name, and texture, allowing a single block to have multiple visual variations.

Variants are defined in the block's JSON file using the `variants` key.

### Variant Structure

The `variants` key accepts an array of objects, each representing a single block variant.

Example:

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
                }
            ]
        }
    ]

### Available Keys

| Key | Description |
| --- | --- |
| `id` | A unique text-based variant identifier used by the program to recognize the variant. It must not contain spaces. |
| `name` | The variant name displayed in the program. |
| `texture` | An array of objects defining the variant's texture and its individual layers. Supports the same texture properties as a standard block. |

### Variant Textures

Each variant can have its own texture configuration using the `texture` key.

The variant texture system works in the same way as for standard blocks. You can use multiple layers and all available texture properties:

- `path` – path to the texture file.
- `flip` – texture flipping (`X`, `Y`, or `XY`).
- `rotate` – texture rotation (`0`, `90`, `180`, or `270`).
- `color` – texture tinting using a HEX color.
- `opacity` – texture opacity (from `0` to `1`).
- `bright` – texture brightness adjustment (from `-1` to `1`).

Texture file paths are resolved from the following folder:

`<your_assetspack>/assets/blocks/`

For more information about individual texture properties, see the **Block Data and Appearance** section.

### Adding More Variants

To add another variant, simply append another object to the `variants` array, specifying its `id`, `name`, and `texture`.

For example:

    "variants": [
        {
            "id": "example_block_left",
            "name": "Example Block Left",
            "texture": [
                {
                    "path": "example_block_left.png"
                }
            ]
        },
        {
            "id": "example_block_right",
            "name": "Example Block Right",
            "texture": [
                {
                    "path": "example_block_right.png"
                }
            ]
        }
    ]

This way, a single block can have multiple variants, each with its own appearance.

