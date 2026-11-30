# tools

`og-card.html` is the source of the 1200x630 images link previews show (LinkedIn, WhatsApp, Slack):
`public/og-image.png` (English) and, opened with `?lang=pt`, `public/og-image-pt.png` (Portuguese). To
regenerate them after changing the card, the tagline or the photo:

```bash
npx vite --port 5174 --strictPort         # serve the repo root (fonts and photo load by absolute path)
# open http://localhost:5174/tools/og-card.html (and .../og-card.html?lang=pt) in a 1200x630 viewport,
# await document.fonts.ready, and screenshot to public/og-image.png (public/og-image-pt.png), e.g. with
# Playwright: page.screenshot({ path }). Check the size with `file public/og-image-pt.png` (1200 x 630).
```
