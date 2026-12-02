"""Create the checked-in storefront image variants from public/media originals."""

import hashlib
import json
from pathlib import Path

from PIL import Image, ImageOps


site = Path(__file__).resolve().parents[1]
media = site / "public" / "media"
output = media / "optimized"
output.mkdir(exist_ok=True)
manifest = {}
quality = {"quality": 88, "alpha_quality": 100, "method": 6}

for source in sorted(media.iterdir()):
    if source.suffix.lower() not in {".jpg", ".png"}:
        continue

    version = hashlib.sha256(b"webp-2" + source.read_bytes()).hexdigest()[:10]
    stem = f"{source.stem}-{version}"
    with Image.open(source) as original:
        image = ImageOps.exif_transpose(original).convert("RGBA" if source.suffix == ".png" else "RGB")

    widths = sorted({min(image.width, width) for width in (160, 320, 640, 1024, 1600, image.width)})
    for width in widths:
        height = round(image.height * width / image.width)
        variant = image.resize((width, height), Image.Resampling.LANCZOS)
        variant.save(output / f"{stem}-{width}.webp", **quality)

    # The full-screen hero uses center cover. Give narrow screens the same
    # center framing without transferring the unseen sides of the room.
    portraits = []
    if source.name.startswith("hero-"):
        native_width = min(image.width, image.height * 2 // 3)
        portraits = sorted({min(native_width, width) for width in (384, 640, native_width)})
        for width in portraits:
            variant = ImageOps.fit(image, (width, round(width * 3 / 2)), Image.Resampling.LANCZOS)
            variant.save(output / f"{stem}-portrait-{width}.webp", **quality)

    manifest[source.name] = [image.width, image.height, stem, widths, portraits]

(site / "src" / "image-variants.json").write_text(
    "{\n" + ",\n".join(f"  {json.dumps(name)}: {json.dumps(value)}" for name, value in manifest.items()) + "\n}\n",
    encoding="utf-8",
)
