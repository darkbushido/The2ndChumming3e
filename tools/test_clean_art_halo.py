"""Synthetic check for tools/clean-art-halo.py: a dark gun-like bar with a white patch, a shut-in hole and a loose speck.
Run: python tools/test_clean_art_halo.py   (Pillow + numpy)"""
import importlib.util
import os

import numpy as np
from PIL import Image

spec = importlib.util.spec_from_file_location('halo', os.path.join(os.path.dirname(__file__), 'clean-art-halo.py'))
halo = importlib.util.module_from_spec(spec); spec.loader.exec_module(halo)

a = np.zeros((200, 200, 4), np.uint8)
a[60:120, 20:180] = (40, 42, 46, 255)      # the object
a[120:140, 40:120] = (236, 236, 236, 255)  # a patch of old background joined to the edge
a[80:100, 80:100] = (250, 250, 250, 255)   # background shut in by the object
a[90:93, 150:153] = (250, 250, 250, 255)   # a small glint: stays
a[10:13, 10:13] = (40, 40, 40, 255)        # a loose speck
out = np.asarray(halo.clean(Image.fromarray(a, 'RGBA')))
assert out[130, 80, 3] == 0, 'the patch stayed'
assert out[90, 90, 3] == 0, 'the shut-in background stayed'
assert out[91, 151, 3] == 255, 'the glint was taken'
assert out[11, 11, 3] == 0, 'the speck stayed'
assert (out[62:78, 22:178, 3] == 255).all() and (out[62:78, 22:178, :3] == a[62:78, 22:178, :3]).all(), 'the object was touched'
print('ok')
