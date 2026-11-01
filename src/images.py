"""Normalises any uploaded photo/screenshot to a phone-friendly 4:3 JPEG at display time.

The original file in assets/ is never modified. Per-image options in config/images.json:

  "trim": [left, top, right, bottom]   percent to cut off each edge first (e.g. app toolbars)
  "fit":  "pad"  (default) whole image kept, blurred fill on the sides; nothing is lost
          "crop" fills the frame, centre-cropped; edges are lost
  "focus": [x, y]  0-100, which part to keep when cropping (default [50, 50] = centre)
"""
import io
from pathlib import Path

import streamlit as st
from PIL import Image, ImageFilter, ImageOps

TARGET_W, TARGET_H = 1280, 960  # 4:3
JPEG_QUALITY = 82


def _trim(img: Image.Image, trim: list[float] | None) -> Image.Image:
    if not trim:
        return img
    left, top, right, bottom = (max(0.0, min(45.0, float(v))) for v in trim)
    w, h = img.size
    return img.crop((int(w * left / 100), int(h * top / 100), int(w * (1 - right / 100)), int(h * (1 - bottom / 100))))


def _crop(img: Image.Image, focus: list[float] | None) -> Image.Image:
    fx, fy = ((focus or [50, 50])[0] / 100, (focus or [50, 50])[1] / 100)
    return ImageOps.fit(img, (TARGET_W, TARGET_H), method=Image.LANCZOS, centering=(fx, fy))


def _pad(img: Image.Image) -> Image.Image:
    # Background: same image, stretched to fill and heavily blurred, slightly darkened.
    bg = ImageOps.fit(img, (TARGET_W, TARGET_H), method=Image.LANCZOS).filter(ImageFilter.GaussianBlur(28))
    bg = Image.blend(bg, Image.new("RGB", bg.size, (0, 0, 0)), 0.25)
    fg = ImageOps.contain(img, (TARGET_W, TARGET_H), method=Image.LANCZOS)
    bg.paste(fg, ((TARGET_W - fg.width) // 2, (TARGET_H - fg.height) // 2))
    return bg


@st.cache_data(show_spinner=False, max_entries=64)
def _render(path_str: str, mtime: float, trim: tuple | None, fit: str, focus: tuple | None) -> bytes:
    img = ImageOps.exif_transpose(Image.open(path_str)).convert("RGB")
    img = _trim(img, list(trim) if trim else None)
    out = _crop(img, list(focus) if focus else None) if fit == "crop" else _pad(img)
    buf = io.BytesIO()
    out.save(buf, "JPEG", quality=JPEG_QUALITY, optimize=True, progressive=True)
    return buf.getvalue()


def normalised_image(path: Path, entry: dict) -> bytes:
    trim = entry.get("trim")
    focus = entry.get("focus")
    return _render(
        str(path), path.stat().st_mtime,
        tuple(trim) if trim else None,
        entry.get("fit", "pad"),
        tuple(focus) if focus else None,
    )
