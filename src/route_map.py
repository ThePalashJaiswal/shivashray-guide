"""Route overview on OpenStreetMap.

Only real GPS coordinates from config/route.json are plotted. Pins are joined by
straight lines (solid = Route A, dashed = Route B); no road geometry is invented.
"""
import folium
import streamlit as st
from streamlit_folium import st_folium

from src.config import loc, route_config, t

COLORS = {"A": "#7A1F1F", "B": "#E8771A"}


def _points(route_key: str, lang: str) -> list[tuple[list[float], str]]:
    route = route_config()["routes"][route_key]
    return [
        (s["coords"], f'{s["id"]}: {loc(s["direction"], lang)}')
        for s in route["steps"]
        if s.get("coords")
    ]


def render_map(lang: str, current_step_id: str | None = None) -> None:
    pts = {k: _points(k, lang) for k in ("A", "B")}
    all_pts = pts["A"] + pts["B"]

    st.markdown(
        f'🟥 {t("legend_a", lang)} &nbsp; 🟧 {t("legend_b", lang)}', unsafe_allow_html=True
    )
    if not all_pts:
        st.info(t("map_pending", lang))
        return

    fmap = folium.Map(tiles="OpenStreetMap", control_scale=True)
    for key, route_pts in pts.items():
        coords = [p[0] for p in route_pts]
        if len(coords) > 1:
            folium.PolyLine(
                coords, color=COLORS[key], weight=5, opacity=0.85,
                dash_array=None if key == "A" else "8 10",
            ).add_to(fmap)
        for (latlng, label) in route_pts:
            is_current = current_step_id and label.startswith(f"{current_step_id}:")
            folium.CircleMarker(
                latlng, radius=11 if is_current else 7, color=COLORS[key],
                fill=True, fill_opacity=1 if is_current else 0.7, tooltip=label,
            ).add_to(fmap)

    if len(all_pts) == 1:
        fmap.location, fmap.options["zoom"] = all_pts[0][0], 17
    else:
        lats = [p[0][0] for p in all_pts]
        lons = [p[0][1] for p in all_pts]
        fmap.fit_bounds([[min(lats), min(lons)], [max(lats), max(lons)]], padding=(25, 25))

    st_folium(fmap, height=420, use_container_width=True, returned_objects=[])
    st.caption(t("map_lines_note", lang))
