# PHSC-FCLE

Static FCLE study hub. Open `index.html` directly, or serve this directory:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

## Checks

Check inline JavaScript without installing packages:

```sh
node tests/check-pages.mjs
```

For layout-only changes, optionally compare the study-content blocks to a Git reference:

```sh
node tests/check-pages.mjs --compare-to origin/main
```

For responsive review, check all four pages at 320, 390, 768, 844, and 1440 pixels wide, including a short landscape viewport. Check light/dark themes, collapsed defaults, topic search and empty results, topic and Review Guide scrolling, flashcard modes and marks, exports, and timeline-to-topic return links. Browser emulation does not replace testing on a physical phone.

On mobile, verify that the Study Tool header and search scroll offscreen with the topic list. The timeline header must also scroll away, with event details expanding inline below the selected event and no nested vertical scroll area. Resize to desktop and back, test empty timeline results, and return from a study topic to confirm the shared detail panel stays intact.
