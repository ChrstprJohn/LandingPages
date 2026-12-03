"""Generate responsive WebP variants from dcdonut's original PNGs."""
from hashlib import sha256
import json
from pathlib import Path

from PIL import Image

site = Path(__file__).resolve().parents[1]
media = site / "public" / "media"
output = media / "optimized"
output.mkdir(exist_ok=True)
manifest = {}

for source in sorted(media.glob("*.png")):
    key = source.stem
    version = sha256(b"dcdonut-webp-v1" + source.read_bytes()).hexdigest()[:10]
    stem = f"{key}-{version}"
    with Image.open(source) as original:
        image = original.convert("RGBA" if "transparency" in original.info or "A" in original.mode else "RGB")
        widths = sorted({min(image.width, width) for width in (96, 192, 320, 480, 640, image.width)})
        for width in widths:
            height = round(image.height * width / image.width)
            resized = image.resize((width, height), Image.Resampling.LANCZOS)
            resized.save(output / f"{stem}-{width}.webp", quality=92, alpha_quality=100, method=6)
        manifest[key] = [image.width, image.height, stem, widths]

(site / "src" / "image-variants.json").write_text(
    "{\n" + ",\n".join(f"  {json.dumps(key)}: {json.dumps(value)}" for key, value in manifest.items()) + "\n}\n",
    encoding="utf-8",
)
