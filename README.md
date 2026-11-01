# Shivashray — The Last Mile Guide

Photo-by-photo directions from House No. 230 → Shiva Properties → Shivashray.
Python + Streamlit + Folium/OpenStreetMap. English and Hindi.

```
shivashray/
├── app.py                  ← screens & navigation (no route data here)
├── config/
│   ├── route.json          ← steps, directions, distances, landmarks, GPS, phone
│   ├── images.json         ← image registry (ID → file name, attribution)
│   └── ui_text.json        ← every button/label in EN + HI
├── assets/
│   ├── route_a/            ← IMG-01 … IMG-07 (House 230 → Shiva Properties)
│   └── route_b/            ← IMG-08 … IMG-12 (Shiva Properties → Shivashray)
├── src/  config.py · ui.py · route_map.py
├── .streamlit/config.toml  ← theme colours
└── requirements.txt
```

---

## 1. Adding photos (no code changes, ever)

Name each photo **exactly** as below, drop it in the folder shown, push to GitHub. Format can be `.jpg`, `.jpeg`, `.png` or `.webp`, any size or shape.

| ID | Put in | File name (+ extension) | What the photo must show |
|---|---|---|---|
| IMG-01 | `assets/route_a/` | `IMG-01_house_230_start` | House No. 230 with its number/gate visible |
| IMG-02 | `assets/route_a/` | `IMG-02_first_right_turn` | The first right turn, seen from the road leading to it |
| IMG-03 | `assets/route_a/` | `IMG-03_after_first_right` | The road immediately after turning right |
| IMG-04 | `assets/route_a/` | `IMG-04_left_turn_at_road_end` | End of that road, where the left turn is |
| IMG-05 | `assets/route_a/` | `IMG-05_road_after_left` | The road after taking the left |
| IMG-06 | `assets/route_a/` | `IMG-06_right_to_shiva_properties` | The right turn that leads to Shiva Properties |
| IMG-07 | `assets/route_a/` | `IMG-07_shiva_properties_arrival` | Shiva Properties signboard |
| IMG-08 | `assets/route_b/` | `IMG-08_shiva_properties_exit` | Road ahead, Shiva Properties at your back |
| IMG-09 | `assets/route_b/` | `IMG-09_first_left_after_shiva` | Approach to the left turn |
| IMG-10 | `assets/route_b/` | `IMG-10_next_right_after_left` | Approach to the right turn |
| IMG-11 | `assets/route_b/` | `IMG-11_final_right_turn` | Approach to the final right |
| IMG-12 | `assets/route_b/` | `IMG-12_shivashray_entrance` | Shivashray gate / nameplate |

Example: `assets/route_a/IMG-03_after_first_right.jpg`

**If a photo is missing**, the app shows a large orange arrow card for that step ("Photo coming soon"). No blank boxes.

**Replacing a photo:** overwrite the file with the same name. Keep only one file per ID (don't leave both `.jpg` and `.png` of the same name).

**Attribution:** IMG-01 to 07 are marked `"source": "google_earth"` in `config/images.json` and show "Imagery © Google Earth" under the photo. If you later swap one for your own photo, change that entry to `"source": "own_photo"` and `"attribution": ""`.

### Size and shape: the app handles it
Upload screenshots **as they are**, any size, any shape. The app converts each to a 4:3, ~1280 px, lightweight JPEG when displayed. Your original file is never changed.

Per-image settings in `config/images.json`:

| Setting | What it does | Example |
|---|---|---|
| `"fit": "pad"` (default) | Keeps the whole screenshot; fills the empty sides with a blurred copy | Safe for everything |
| `"fit": "crop"` | Fills the frame edge to edge; trims the excess | Best for tall phone screenshots |
| `"focus": [x, y]` | With crop: which part to keep, 0-100 (50,50 = centre; 50,70 = lower middle) | `"focus": [50, 65]` |
| `"trim": [l, t, r, b]` | % to cut from each edge **first**, e.g. Google Earth's toolbar | `"trim": [0, 9, 0, 6]` |

Example for a portrait phone screenshot with a toolbar on top:
```json
"IMG-03": { "folder": "assets/route_a", "file": "IMG-03_after_first_right", "source": "google_earth",
            "attribution": "Imagery © Google Earth", "fit": "crop", "focus": [50, 60], "trim": [0, 9, 0, 0] }
```
Don't trim off Google's logo/attribution printed on the image.

### Photo rules for the Route B photos you take yourself
1. **Hold the phone horizontally.** It fills the 4:3 frame without cropping or padding.
2. **Shoot the approach, not the corner.** Stand ~10 m *before* the turn, facing the direction of travel.
3. **Eye height, daylight, one landmark in frame**; put that landmark in the `landmark` field in `route.json`.
4. Optional: draw an orange arrow on the turn with your phone's markup tool.

---

## 2. Editing route text, distances, landmarks, phone

Everything is in `config/route.json`. Each step looks like:

```json
{
  "id": "A3", "image": "IMG-03", "arrow": "right",
  "direction": { "en": "Take the first right turn", "hi": "पहला दाहिना मोड़ लें" },
  "distance_m": null,
  "landmark": { "en": "Blue gate of Sharma Kirana", "hi": "शर्मा किराना का नीला गेट" },
  "coords": null
}
```

- `arrow`: `start`, `straight`, `left`, `right`, `arrive` (used when no photo exists).
- `distance_m`: a number, or `null` to hide it. Route A segment distances are currently unknown.
- `landmark`: leave `""` to hide.
- At the top, `app.host_phone` (e.g. `"+919876543210"`) adds a "Still stuck? Call us" button. `destination_maps_link` adds an "Open in Google Maps" button on the final screen.

All button labels live in `config/ui_text.json`.

---

## 3. Adding GPS coordinates (from your desk, no walking)

1. Open Google Maps on a laptop and switch to **Satellite** view.
2. Right-click the exact spot (e.g. the corner of the first right turn) → click the coordinates at the top of the menu to copy them (looks like `23.2512, 77.4123`).
3. Paste into that step's `coords` as `[23.2512, 77.4123]`.

Do this for every step that marks a point: A1 (House 230), A3, A5, A6, A7 (Shiva Properties), B2, B3, B4, B5 (Shivashray). The map shows only real pins, joined by straight lines (solid maroon = Route A, dashed orange = Route B). Lines do not follow road shapes; that's deliberate.

Until coordinates are added, the map button shows a short notice instead of a map.

---

## 4. Putting it online

**GitHub (one time)**
1. Create a new repository on github.com, e.g. `shivashray-guide`. Public is simplest (Streamlit's free tier needs it, or a private repo with Streamlit access granted).
2. Click **Add file → Upload files**, drag in the *contents* of this folder (keep the folder structure), **Commit**.
   - Note: GitHub's web uploader skips hidden folders. Create `.streamlit/config.toml` via **Add file → Create new file**, type `.streamlit/config.toml` as the name, paste the contents.

**Streamlit Community Cloud (one time)**
1. Go to share.streamlit.io, sign in with GitHub.
2. **Create app** → pick the repo, branch `main`, main file `app.py`.
3. Choose a custom subdomain such as `shivashray-guide` → **Deploy**.

**Every later update** (new photo, new landmark): upload/edit the file on GitHub → Commit. The app updates itself within a minute.

**Shareable links**
- Full guide: `https://<your-app>.streamlit.app`
- Straight to the final 220 m: `https://<your-app>.streamlit.app/?start=B`
- In Hindi: add `&lang=hi` (or `?lang=hi`)

⚠️ Free Streamlit apps **sleep after a period with no visitors**, and the first visitor then sees a "wake up" screen. Open the link yourself shortly before guests are due.

---

## 5. Run locally (optional)

```bash
pip install -r requirements.txt
streamlit run app.py
```
