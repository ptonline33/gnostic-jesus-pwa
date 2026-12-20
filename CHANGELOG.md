# Changelog

## 2026-12-19 — Created The Gnostic Jesus reading PWA

**Project:** `gnostic-jesus-pwa`

### What was done (plain English)
- Built a new offline-friendly reading app for exploring Jesus in the familiar gospels and in Gnostic texts such as Thomas, Philip and Mary.
- The writing is original, plain English, and clearly labeled so a reader knows whether they are reading a canonical text summary, a Gnostic text summary, historical context, or interpretation.
- Each of the 21 chapters ends with a single journal question; the app saves checkmarks, personal notes, and the last chapter read in the browser.
- Styled the app with the Aetheria Omarchy palette used on this machine, and added a PWA install button with manual browser-menu instructions as a fallback.

### Technical details
- Created `public/index.html`, `public/css/style.css`, `public/js/app.js`, `public/data.json`, `public/manifest.webmanifest`, `public/sw.js` (`gnostic-jesus-pwa-v1`), PNG/SVG icons, and local iA Writer fonts.
- `public/data.json`: 6 topic sections plus a “Complete Edition” collecting all 21 chapters in reading order; 4,561 words of original summaries.
- `vercel.json`: cache headers for the service worker, manifest, data, icons, and fonts.
- Added `README.md` explaining the reading stance, local HTTP server, and file layout.

### Verification
- `node --check public/js/app.js`, `python3 -m json.tool public/data.json`, `python3 -m json.tool public/manifest.webmanifest` and `python3 -m json.tool vercel.json` all passed.
- Served `public/` on port 8011 and tested in headless Chromium via CDP: 7 section cards, 21 chapters / 6 sections, Thomas section opens with 4 chapter tabs and a labeled Gnostic chapter, chapter navigation works, mark-read and notes persist to `localStorage`, back navigation works, and the install button reveals the fallback instructions.
