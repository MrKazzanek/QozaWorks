
# Sorting Blocks in the Inventory

The `blocks_order.txt` file allows you to manually set the display order of blocks in the inventory. This lets you customize the block layout according to your preferences.

To use this feature, create a `blocks_order.txt` file in the `data/` folder of your AssetsPack:

`<your_assetspack>/data/blocks_order.txt`

### File Structure

The `blocks_order.txt` file contains block identifiers (`id`), each of which must be placed on a separate line.

**The order of entries matters:** the higher an identifier appears in the list, the earlier its corresponding block will be displayed in the inventory. The first entry represents the first block in the list, the second entry represents the second block, and so on.

Example:

    grass_block
    dirt
    stone
    oak_log
    diamond_ore

In the example above, `grass_block` will be the first block, `dirt` the second, and `stone` the third.

### Default Block Order

Below is the complete default list of blocks included in the program, along with their identifiers and display order in the inventory.

You can copy it into your own `blocks_order.txt` file and modify it as needed.



```txt
short_grass
tall_grass
fern
large_fern
bush
short_dry_grass
tall_dry_grass
dead_bush
cactus_flower
dandelion
poppy
blue_orchid
allium
red_mushroom
brown_mushroom
vines
cactus
pumpkin
sugar_cane
cobweb
grass_block
podzol
mycelium
dirt
coarse_dirt
rooted_dirt
clay
mud
sand
red_sand
gravel
snow_block
powder_snow
snow
ice
packed_ice
blue_ice
water
lava
moss_block
moss_carpet
pale_moss_block
pale_moss_carpet
oak_log
spruce_log
birch_log
jungle_log
acacia_log
dark_oak_log
mangrove_log
cherry_log
pale_oak_log
oak_leaves
spruce_leaves
birch_leaves
jungle_leaves
acacia_leaves
dark_oak_leaves
mangrove_leaves
cherry_leaves
pale_oak_leaves
azalea_leaves
flowering_azalea_leaves
sandstone
red_sandstone
stone
dripstone_block
granite
andesite
tuff
diorite
calcite
smooth_basalt
deepslate
coal_ore
copper_ore
iron_ore
lapis_ore
redstone_ore
emerald_ore
gold_ore
diamond_ore
deepslate_coal_ore
deepslate_copper_ore
deepslate_iron_ore
deepslate_lapis_ore
deepslate_redstone_ore
deepslate_emerald_ore
deepslate_gold_ore
deepslate_diamond_ore
raw_copper_block
raw_iron_block
raw_gold_block
prismarine
amethyst_block
budding_amethyst
small_amethyst_bud
medium_amethyst_bud
large_amethyst_bud
amethyst_cluster
soul_sand
soul_soil
magma_block
obsidian
crying_obsidian
bedrock
redstone_lamp
crafting_table
loom
fletching_table
furnace
smoker
blast_furnace
barrel
glass
tinted_glass
white_stained_glass
light_gray_stained_glass
gray_stained_glass
black_stained_glass
brown_stained_glass
red_stained_glass
orange_stained_glass
yellow_stained_glass
lime_stained_glass
green_stained_glass
cyan_stained_glass
light_blue_stained_glass
blue_stained_glass
purple_stained_glass
magenta_stained_glass
pink_stained_glass
```
  


### Important Information

- Each identifier must match the `id` of an existing block.
- Each identifier must be placed on a separate line.
- Changing the order of entries changes the display order of blocks in the inventory.
- You can freely rearrange blocks to customize the inventory according to your preferences.
