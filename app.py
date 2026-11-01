"""Shivashray — The Last Mile Guide.

Screens: home -> step (Route A) -> handoff -> step (Route B) -> arrived.
Map is a toggle on every screen. Deep links: ?start=A | ?start=B and ?lang=hi.
"""
import streamlit as st

from src.config import loc, route_config, t
from src.route_map import render_map
from src.ui import inject_css, step_text, step_visual

st.set_page_config(page_title="Shivashray Guide", page_icon="🛕", layout="centered")
inject_css()

CFG = route_config()
ROUTES = CFG["routes"]
APP = CFG["app"]

# ---------- state ----------
ss = st.session_state
if "screen" not in ss:
    qp = st.query_params
    ss.lang = "hi" if qp.get("lang") == "hi" else "en"
    start = qp.get("start", "").upper()
    if start in ROUTES:
        ss.screen, ss.route, ss.idx = "step", start, 0
    else:
        ss.screen, ss.route, ss.idx = "home", None, 0
    ss.show_map = False


def go(screen: str, route: str | None = None, idx: int = 0) -> None:
    ss.screen, ss.route, ss.idx, ss.show_map = screen, route, idx, False


def next_step() -> None:
    steps = ROUTES[ss.route]["steps"]
    if ss.idx < len(steps) - 1:
        ss.idx += 1
    elif ss.route == "A":
        go("handoff")
    else:
        go("arrived")


def prev_step() -> None:
    if ss.idx > 0:
        ss.idx -= 1
    elif ss.route == "B" and ss.get("came_from_a"):
        go("step", "A", len(ROUTES["A"]["steps"]) - 1)
    else:
        go("home")


lang = ss.lang

# ---------- header ----------
head, toggle = st.columns([4, 1.3])
with head:
    st.markdown(f"### {t('app_title', lang)}")
with toggle:
    choice = st.segmented_control(
        "lang", ["EN", "हिं"], default="हिं" if lang == "hi" else "EN",
        label_visibility="collapsed", key="lang_pick",
    )
    new_lang = "hi" if choice == "हिं" else "en"
    if choice and new_lang != lang:
        ss.lang = new_lang
        st.rerun()


def footer(current_step_id: str | None = None) -> None:
    st.divider()
    c1, c2 = st.columns(2)
    if c1.button(t("map", lang), use_container_width=True):
        ss.show_map = not ss.show_map
        st.rerun()
    if ss.screen != "home" and c2.button(t("home", lang), use_container_width=True):
        go("home")
        st.rerun()
    if ss.show_map:
        render_map(lang, current_step_id)
    if APP.get("host_phone"):
        st.link_button(t("call_host", lang), f"tel:{APP['host_phone']}", use_container_width=True)


# ---------- screens ----------
if ss.screen == "home":
    st.markdown(f'<div class="sv-tag">{t("tagline", lang)}</div>', unsafe_allow_html=True)
    st.markdown(f"#### {t('where_are_you', lang)}")
    for key, route in ROUTES.items():
        label = f"{loc(route['title'], lang)}  ·  {route['total_distance_m']} {t('metres', lang)}"
        if st.button(label, key=f"start_{key}", use_container_width=True, type="primary" if key == "A" else "secondary"):
            ss.came_from_a = False
            go("step", key, 0)
            st.rerun()
    total = sum(r["total_distance_m"] for r in ROUTES.values())
    st.caption(f"{t('total', lang)} ≈ {total / 1000:.2f} km · {t('preliminary', lang)}")
    footer()

elif ss.screen == "step":
    route = ROUTES[ss.route]
    steps = route["steps"]
    step = steps[ss.idx]
    st.markdown(
        f'<div class="sv-progress">{loc(route["title"], lang)} · {t("step", lang)} {ss.idx + 1} {t("of", lang)} {len(steps)}</div>',
        unsafe_allow_html=True,
    )
    st.progress((ss.idx + 1) / len(steps))
    step_visual(step, lang)
    step_text(step, lang)
    b1, b2 = st.columns(2)
    if b1.button(t("prev", lang), use_container_width=True):
        prev_step()
        st.rerun()
    if b2.button(t("next", lang), use_container_width=True, type="primary"):
        next_step()
        st.rerun()
    footer(step["id"])

elif ss.screen == "handoff":
    last_a = ROUTES["A"]["steps"][-1]
    step_visual(last_a, lang)
    st.markdown(
        f'<div class="sv-handoff"><h3>{t("handoff_title", lang)}</h3>{t("handoff_body", lang)}</div>',
        unsafe_allow_html=True,
    )
    if st.button(t("handoff_cta", lang), type="primary", use_container_width=True):
        ss.came_from_a = True
        go("step", "B", 0)
        st.rerun()
    if st.button(t("prev", lang), use_container_width=True):
        go("step", "A", len(ROUTES["A"]["steps"]) - 1)
        st.rerun()
    footer(last_a["id"])

elif ss.screen == "arrived":
    final = ROUTES["B"]["steps"][-1]
    step_visual(final, lang)
    st.markdown(f"## {t('arrived', lang)}")
    if APP.get("destination_maps_link"):
        st.link_button(t("open_maps", lang), APP["destination_maps_link"], use_container_width=True)
    footer(final["id"])
