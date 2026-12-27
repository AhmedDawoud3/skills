"""Resize hook images and pack them as base64 JPEG data URIs for HOOKSRC.

Usage:
  python -I pack_hook_images.py <images_dir> <out_js_or_json> [--max-width 1024] [--quality 82]

Reads .png, .jpg, .jpeg, and .webp files from <images_dir>. The step ID is the
filename stem with an optional leading "hook_" stripped. Outputs either a JSON
object (when the output path ends with .json) or a content file that fills HOOKSRC.
"""
import argparse
import base64
import io
import json
import os
import sys
from PIL import Image

EXTS = {".png", ".jpg", ".jpeg", ".webp"}


def to_rgb(im: Image.Image) -> Image.Image:
    if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
        rgba = im.convert("RGBA")
        bg = Image.new("RGB", rgba.size, (255, 255, 255))
        bg.paste(rgba, mask=rgba.split()[3])
        return bg
    return im.convert("RGB")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Resize hook images and pack them as base64 JPEG data URIs."
    )
    parser.add_argument("images_dir", help="Folder containing hook images")
    parser.add_argument("out_path", help="Output .js or .json file path")
    parser.add_argument("--max-width", type=int, default=1024, help="Max width in px (default: 1024)")
    parser.add_argument("--quality", type=int, default=82, help="JPEG quality (default: 82)")
    args = parser.parse_args()

    if not os.path.isdir(args.images_dir):
        print(f"Error: images_dir not found: {args.images_dir}", file=sys.stderr)
        return 1

    files = sorted(
        f for f in os.listdir(args.images_dir)
        if os.path.splitext(f)[1].lower() in EXTS
    )
    if not files:
        print(f"No images found in {args.images_dir}", file=sys.stderr)
        return 1

    packed = {}
    total_bytes = 0
    for fname in files:
        path = os.path.join(args.images_dir, fname)
        stem = os.path.splitext(fname)[0]
        step_id = stem[5:] if stem.startswith("hook_") else stem

        with Image.open(path) as raw:
            im = to_rgb(raw)
            w, h = im.size
            if w > args.max_width:
                nh = max(1, round(h * (args.max_width / w)))
                im = im.resize((args.max_width, nh), Image.Resampling.LANCZOS)
                w, h = im.size
            buf = io.BytesIO()
            im.save(buf, format="JPEG", quality=args.quality, optimize=True)
            raw_bytes = buf.getvalue()
            b64 = base64.b64encode(raw_bytes).decode("ascii")
            packed[step_id] = f"data:image/jpeg;base64,{b64}"
            total_bytes += len(raw_bytes)
            print(f"{step_id}: {w}x{h}, {len(raw_bytes) / 1024:.1f} KB")

    out_dir = os.path.dirname(os.path.abspath(args.out_path))
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)

    with open(args.out_path, "w", encoding="utf-8") as fh:
        if args.out_path.lower().endswith(".json"):
            json.dump(packed, fh, indent=2)
            fh.write("\n")
        else:
            fh.write(f"Object.assign(HOOKSRC,{json.dumps(packed, separators=(',', ':'))});\n")

    print(f"Packed {len(packed)} image(s), {total_bytes / 1024:.1f} KB raw JPEG -> {args.out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
