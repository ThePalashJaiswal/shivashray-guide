"""Loads route, image and UI-text configuration. No route data lives in code."""
import json
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG_DIR = ROOT / "config"
IMAGE_EXTS = (".jpg", ".jpeg", ".png", ".webp", ".JPG", ".JPEG", ".PNG", ".WEBP")


@lru_cache(maxsize=None)
def _load(name: str) -> dict:
    with open(CONFIG_DIR / name, encoding="utf-8") as f:
        data = json.load(f)
    data.pop("_comment", None)
    return data


def route_config() -> dict:
    return _load("route.json")


def image_registry() -> dict:
    return _load("images.json")


def ui_text() -> dict:
    return _load("ui_text.json")


def t(key: str, lang: str) -> str:
    """UI string in the chosen language, falling back to English."""
    entry = ui_text().get(key, {})
    return entry.get(lang) or entry.get("en") or key


def loc(field: dict | None, lang: str) -> str:
    """Pick a language from a {"en": ..., "hi": ...} field in route.json."""
    if not field:
        return ""
    return field.get(lang) or field.get("en") or ""


def resolve_image(image_id: str) -> tuple[Path | None, dict]:
    """Return (path_to_existing_file_or_None, registry_entry) for an image ID.

    Any of .jpg/.jpeg/.png/.webp is accepted, so the owner only has to match the
    file name, not the format.
    """
    entry = image_registry().get(image_id, {})
    if not entry:
        return None, {}
    folder = ROOT / entry["folder"]
    for ext in IMAGE_EXTS:
        candidate = folder / f"{entry['file']}{ext}"
        if candidate.is_file():
            return candidate, entry
    return None, entry
