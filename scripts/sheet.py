"""Contact sheet of rendered stills: python3 scripts/sheet.py DIR [cols]"""
import glob
import sys

from PIL import Image

d = sys.argv[1]
cols = int(sys.argv[2]) if len(sys.argv) > 2 else 5
fs = sorted(glob.glob(d + "/f*.png"))
ims = [Image.open(f) for f in fs]
w, h = ims[0].size
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (w * cols, h * rows), "white")
for i, im in enumerate(ims):
    sheet.paste(im, ((i % cols) * w, (i // cols) * h))
sheet.save(d + "/sheet.jpg", quality=85)
print(sheet.size)
