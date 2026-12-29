"""One picture of many: sheet.py OUT.png COLS X0 Y0 X1 Y1 WIDTH a.png b.png ..."""
import sys; from PIL import Image
o, c, a, b, x, y, w = sys.argv[1], *map(int, sys.argv[2:8]); P = [Image.open(f).convert('RGB').crop((a, b, x, y)) for f in sys.argv[8:]]; h = round(w * (y - b) / (x - a)); g = 8; r = -(-len(P) // c)
S = Image.new('RGB', (c * w + (c + 1) * g, r * h + (r + 1) * g), (18, 11, 8))
for i, p in enumerate(P): S.paste(p.resize((w, h), Image.LANCZOS), (g + i % c * (w + g), g + i // c * (h + g)))
S.save(o)
