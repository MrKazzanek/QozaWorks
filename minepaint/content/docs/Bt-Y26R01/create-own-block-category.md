
# Create Own Block Category

Block categories allow you to organize blocks in the inventory by grouping them according to their purpose or type.

To add a custom category, create a `categories.json` file in the `data/` folder of your AssetsPack:

`<your_assetspack>/data/categories.json`

### JSON File Structure

The `categories.json` file contains an array of objects, each defining a single category.

Example file contents showing the program's default categories:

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
| `id` | A unique text-based category identifier. It is used to assign blocks to their respective categories. It should not be duplicated within the category list. |
| `name` | The category name displayed in the block inventory. |

### Adding a Custom Category

To add a new category, simply append another object to the array, specifying its `id` and `name`.

Example:

    {
        "id": "decoration",
        "name": "Decoration"
    }

**Important Information:**

- Each category must have a unique `id`.
- The category identifier (`id`) is used in block JSON files to assign them to the appropriate categories through the `categories` key.
- The order of categories in the JSON file matters. The higher a category appears in the code, the higher it will be displayed in the inventory category list.
- You can also edit existing categories by changing their `name` or other properties while keeping their original `id`. This ensures that blocks assigned to those categories will remain in them.

### Editing Existing Categories

You do not need to create new identifiers to rename an existing category. Simply use its current `id` and change the `name` value.

For example, to rename the `nature` category to `Plants`, use:

    {
        "id": "nature",
        "name": "Plants"
    }

This allows you to customize category names and their order to suit your AssetsPack.
