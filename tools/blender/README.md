Items are modelled in Blender via Python (pip install bpy, Python 3.13): `python build.py all` writes GLB + preview PNG per item to /tmp/bl/out,
`python icons.py` renders the 6 rarity icons per item. GLBs go into src/game/itemModels.ts (base64), icons into assets/items/ + src/game/itemIcons.ts.
Material names `glow` and `gem` are recoloured by the viewer per rarity.
