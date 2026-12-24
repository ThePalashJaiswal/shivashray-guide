# Shivashray guide, version 2

Turn-by-turn guide from House No. 230 to Shivashray: live location, spoken directions in English and Hindi, wrong-turn warnings, day and night colours, and it works without signal after the first open. Plain HTML, CSS and JavaScript; there is nothing to build or install.

## Put it online

Upload this whole folder to any static host that serves https (live location does not work without https). Do not open index.html straight from disk: it needs a web address.

- **GitHub Pages (this repository):** Settings > Pages > Deploy from a branch > `main` and `/ (root)` > Save. The guide then opens at https://thepalashjaiswal.github.io/shivashray-guide/
- **Netlify or Cloudflare Pages:** also work; drag the folder in.

`app.py` and `requirements.txt` only keep the old Streamlit link useful: it now shows a button to the new guide. Delete both once nobody uses that link.

`route.json` contains the exact position of the house and the host's phone number. Anyone who can open the site, or a public repository holding it, can read that.

## Change things

Everything is in `route.json`.

| To do this | Change |
|---|---|
| Change the "Call the host" number | `host.phone`, with country code, such as `919876543210` |
| Add a parking or bell note on arrival | `host.arrivalNote` |
| Add a photo to a step | Put it in `photos/`, then set `photo` and `size` ([width, height]) on that step |
| Draw the arrow on a photo | `arrow`: an SVG path in the photo's own pixels |
| Circle a landmark | `ring`: [centre x, centre y, half width, half height] in pixels |
| Correct the road line | `path`, then the `from` and `to` metres on the steps |

After any change, raise the version in the first line of `sw.js`, and add new photos to its list, so phones refresh their saved copy.

## Links you can send

- Normal: `https://your-site/`
- Hindi: `?lang=hi`
- With a guest's name: `?guest=Sharma%20family`
- See the night colours: `?night=1`
