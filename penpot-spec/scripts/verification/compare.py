"""Compare decoded RGBA values at native size. Requires Pillow."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageChops

ref, actual, folder, tolerance = sys.argv[1:]
out = Path(folder)
a, b = (Image.open(path).convert("RGBA") for path in (ref, actual))
if a.size != b.size:
    sys.exit(f"Size mismatch: {a.size} vs {b.size}")
delta = ImageChops.difference(a, b)
r, g, blue, alpha = delta.split()
maximum = ImageChops.lighter(ImageChops.lighter(r, g), ImageChops.lighter(blue, alpha))
mask = maximum.point(lambda value: 255 if value > int(tolerance) else 0)
count = mask.histogram()[255]
total = a.width * a.height
report = dict(width=a.width, height=a.height, tolerance=int(tolerance), different=count,
              pixels=total, percent=100*count/total, bounds=mask.getbbox(),
              maxChannelDelta=maximum.getextrema()[1])
diff = Image.new("RGB", a.size, "black")
diff.paste("#ff0066", (0, 0, *a.size), mask)
strip = Image.new("RGBA", (3*a.width, a.height))
for index, (name, img) in enumerate([("reference", a), ("actual", b), ("diff", diff)]):
    strip.paste(img, (index*a.width, 0))
    img.save(out / (name+".png"))
strip.save(out/"comparison.png")
text = json.dumps(report, indent=2)
(out/"report.json").write_text(text)
(out/"report.html").write_text('<!doctype html><meta charset="utf-8"><title>Penpot comparison</title>'
    '<h1>Reference / actual / differences</h1><pre>'+text+'</pre><img style="max-width:100%" src="comparison.png" alt="Reference, actual and differences">')
print(text)
