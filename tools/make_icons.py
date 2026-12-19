"""Lager app-ikonene fra et bilde som er lastet opp i mappa ikon/.

Brukes av publiseringen (.github/workflows/pages.yml):
    python3 tools/make_icons.py <bildefil> <mappe-for-ikoner>
Bildet beskjæres til et kvadrat fra midten og skaleres til alle størrelsene appen trenger.
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps, ImageStat

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)

img = ImageOps.exif_transpose(Image.open(src)).convert("RGBA")
side = min(img.size)
img = ImageOps.fit(img, (side, side), method=Image.LANCZOS, centering=(0.5, 0.5))

# Fyllfarge for ikoner uten gjennomsiktighet: snittfargen langs øverste kant av bildet.
r, g, b, _ = [int(v) for v in ImageStat.Stat(img.crop((0, 0, side, max(1, side // 20)))).mean]
bg = (r, g, b, 255)

def flat(size, scale=1.0):
    canvas = Image.new("RGBA", (size, size), bg)
    inner = int(size * scale)
    canvas.alpha_composite(img.resize((inner, inner), Image.LANCZOS), ((size - inner) // 2, (size - inner) // 2))
    return canvas.convert("RGB")

img.resize((192, 192), Image.LANCZOS).save(out / "icon-192.png")
img.resize((512, 512), Image.LANCZOS).save(out / "icon-512.png")
flat(180).save(out / "apple-touch-icon.png")
flat(512, 0.8).save(out / "maskable-512.png")  # Android kan klippe kantene, så bildet får litt luft rundt seg
print(f"Ikoner laget fra {src.name} ({side}x{side})")
