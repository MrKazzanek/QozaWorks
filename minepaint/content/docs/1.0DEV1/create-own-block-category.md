
# Create Own Block Category

Block categories allow you to organize blocks in the inventory by grouping them according to their purpose or type.

To add a custom category, create a `categories.json` file in the `data/` folder of your AssetsPack:

`<your_assetspack>/data/categories.json`

### JSON File Structure

The `categories.json` file contains an array of objects, each defining a single category.

Below is an example showing the program's default categories:

    [
        {
            "id": "nature",
            "name": "Nature"
        },
        {
            "id": "building",
            "name": "Building"
        },
        {
            "id": "colored",
            "name": "Colored"
        },
        {
            "id": "redstone",
            "name": "Redstone"
        },
        {
            "id": "functional",
            "name": "Functional"
        },
        {
            "id": "special",
            "name": "Special"
        }
    ]

### Available Keys

| Key | Description |
| --- | --- |
| `id` | A unique text-based category identifier. It is used to assign blocks to their respective categories. It must not be duplicated within the category list. |
| `name` | The category name displayed in the block inventory. |
| `visible` | Determines whether the category is visible in the inventory. Setting this to `false` hides the category. |

### Adding a Custom Category

To add a new category, simply append another object to the array, specifying its `id` and `name`.

Example:

    {
        "id": "decoration",
        "name": "Decoration"
    }

You can also hide a category by adding the `visible` key and setting its value to `false`:

    {
        "id": "decoration",
        "name": "Decoration",
        "visible": false
    }

**Important Information:**

- Each category must have a unique `id`.
- The category identifier (`id`) is used in block JSON files to assign blocks to the appropriate categories through the `categories` key.
- The order of categories in the JSON file matters. The higher a category appears in the code, the higher it will be displayed in the inventory category list.
- The `visible` key is optional. Setting it to `false` hides the category from the inventory.
- You can also edit existing categories by changing their `name` or `visible` values while keeping their original `id`. This ensures that blocks assigned to those categories will remain in them.

### Editing Existing Categories

You do not need to create new identifiers to change the name or visibility of an existing category. Simply use its current `id` and modify the relevant values.

For example, to rename the `nature` category to `Plants`, use:

    {
        "id": "nature",
        "name": "Plants"
    }

You can also hide this category:

    {
        "id": "nature",
        "name": "Plants",
        "visible": false
    }

This allows you to customize category names, visibility, and order to suit your AssetsPack.
