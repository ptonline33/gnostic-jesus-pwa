# The Gnostic Jesus — PWA

An educational, offline-friendly reading app about Jesus in the canonical gospels and in Gnostic texts. It is written in plain English, clearly labels what kind of claim each chapter is making, and ends every chapter with a reflection question for journaling.

## What's inside

- **6 sections + a complete edition** — 21 original chapters covering the canonical gospels, the Gospel of Thomas, the Gospel of Philip, Mary Magdalene and the Gospel of Mary, the Nag Hammadi world, and how to read with discernment.
- **Clear labels** — every chapter is marked as “Canonical text”, “Gnostic text”, “Historical context”, or “Interpretation”.
- **Reading tools** — chapter tabs, previous/next navigation, search, per-chapter notes, read checkmarks, and saved reading position.
- **PWA** — Aetheria Omarchy palette, always-visible Install button with manual fallback instructions, manifest, icons, and service worker for offline reading.
- **Original summaries** — these are retellings written for this app, not translations. Quoted-looking phrases are paraphrases unless a chapter says otherwise.

## Run locally

The app fetches `data.json`, so serve the folder over HTTP:

```bash
cd /home/ptalwar/Projects/gnostic-jesus-pwa/public
python3 -m http.server 8011
# open http://localhost:8011
```

## Files

- `public/index.html` — app shell and views.
- `public/css/style.css` — Aetheria-themed responsive styles and local iA Writer fonts.
- `public/js/app.js` — catalogue, reader, progress, notes, search, and install flow.
- `public/data.json` — all sections and chapters.
- `public/sw.js` — offline cache (`gnostic-jesus-pwa-v1`).
- `vercel.json` — cache and content-type headers for deployment.

## Reading stance

This app is educational, not devotional or apologetic. It does not claim that Gnostic texts are “the real Jesus” or that the canonical gospels are less interesting. It puts labeled witnesses side by side and asks the reader to compare them carefully.
