"""Visual building blocks: theme CSS, photo/arrow card, step text."""
import streamlit as st

from src.config import loc, resolve_image, t
from src.images import normalised_image

# Saffron + deep maroon: warm, legible in harsh outdoor sunlight.
CSS = """
<style>
:root { --saffron:#E8771A; --maroon:#7A1F1F; --cream:#FFF8EE; --ink:#2B1B12; --muted:#7B6A5C; }
.block-container { max-width: 520px; padding-top: 1.2rem; padding-bottom: 3rem; }
h1, h2, h3 { color: var(--maroon); }
.sv-tag { color: var(--muted); font-size: .95rem; margin-top:-.6rem; }
.sv-progress { font-weight:700; color: var(--saffron); letter-spacing:.04em; text-transform:uppercase; font-size:.85rem; }
.sv-direction { font-size: 1.55rem; font-weight: 800; line-height: 1.25; color: var(--ink); margin: .6rem 0 .3rem; }
.sv-meta { font-size: 1.05rem; color: var(--ink); margin:.15rem 0; }
.sv-meta b { color: var(--maroon); }
.sv-credit { font-size: .72rem; color: var(--muted); text-align:right; margin-top:-.4rem; }
.sv-arrow { background: var(--cream); border: 2px dashed #E9C9A3; border-radius: 18px;
            aspect-ratio: 4 / 3; display:flex; flex-direction:column; align-items:center; justify-content:center; }
.sv-arrow small { color: var(--muted); margin-top:.4rem; font-size:.85rem; }
.sv-handoff { background: var(--cream); border-left: 6px solid var(--saffron); border-radius: 12px;
              padding: 1rem 1.1rem; margin: .8rem 0; }
.sv-handoff h3 { margin:0 0 .3rem; }
.stButton > button { min-height: 3.2rem; font-size: 1.05rem; font-weight: 700; border-radius: 12px; }
</style>
"""

# Arrow glyphs drawn as SVG so missing photos never leave a blank box.
_ARROWS = {
    "straight": '<path d="M60 105 V30 M35 52 L60 25 L85 52"/>',
    "left":     '<path d="M85 105 V60 Q85 45 70 45 H30 M50 25 L28 45 L50 65"/>',
    "right":    '<path d="M35 105 V60 Q35 45 50 45 H90 M70 25 L92 45 L70 65"/>',
    "start":    '<circle cx="60" cy="65" r="14"/><path d="M60 51 V20 M45 33 L60 18 L75 33"/>',
    "arrive":   '<path d="M60 105 C60 80 32 68 32 45 A28 28 0 1 1 88 45 C88 68 60 80 60 105 Z"/><circle cx="60" cy="45" r="9"/>',
}


def inject_css() -> None:
    st.markdown(CSS, unsafe_allow_html=True)


def arrow_card(kind: str, lang: str) -> None:
    glyph = _ARROWS.get(kind, _ARROWS["straight"])
    svg = (
        '<svg viewBox="0 0 120 120" width="55%" fill="none" stroke="#E8771A" '
        'stroke-width="11" stroke-linecap="round" stroke-linejoin="round">'
        f"{glyph}</svg>"
    )
    st.markdown(
        f'<div class="sv-arrow">{svg}<small>{t("no_photo", lang)}</small></div>',
        unsafe_allow_html=True,
    )


def step_visual(step: dict, lang: str) -> None:
    """Photo if one has been uploaded for this step, else a large arrow card."""
    path, entry = resolve_image(step.get("image", ""))
    if path:
        st.image(normalised_image(path, entry), width="stretch")
        if entry.get("attribution"):
            st.markdown(f'<div class="sv-credit">{entry["attribution"]}</div>', unsafe_allow_html=True)
    else:
        arrow_card(step.get("arrow", "straight"), lang)


def step_text(step: dict, lang: str) -> None:
    st.markdown(f'<div class="sv-direction">{loc(step["direction"], lang)}</div>', unsafe_allow_html=True)
    if step.get("distance_m"):
        st.markdown(
            f'<div class="sv-meta">📏 {t("approx", lang)} <b>{step["distance_m"]} {t("metres", lang)}</b></div>',
            unsafe_allow_html=True,
        )
    landmark = loc(step.get("landmark"), lang)
    if landmark:
        st.markdown(f'<div class="sv-meta">👁 {t("landmark", lang)}: <b>{landmark}</b></div>', unsafe_allow_html=True)
