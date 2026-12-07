# QA report — 7 December 2026

The rebuilt static site was checked in three independent passes before packaging.

## Pass 1 — source and asset integrity

- `node --check script.js` passed.
- HTML parsed; all 16 IDs are unique.
- All 17 local HTML asset references exist; CSS parsed into 168 rules with balanced braces and valid local font/image URLs.
- Confirmed the site contains no autoplay attribute or `video.play()` call; scroll uses direct `currentTime` seeking.
- Fully decoded both MP4 files: desktop 720×1280, 28.20 s; mobile 576×1024, 28.21 s.

## Pass 2 — browser layout and film behavior

Chromium responsive emulation passed at 320×640, 320×740, 390×844, 430×932, 844×390, 760×900, 1024×768 and 1440×900.

- No horizontal overflow or hero-copy overlap at the tested sizes.
- The correct mobile/desktop source is selected; the video remains paused at load.
- Scrolling 430 px on a 390×844 viewport moved the paused film to about 8.98 s; scrolling back returned it to 0 s.
- Screenshot comparison confirmed a visible image change between scroll positions.

## Pass 3 — site interactions

- All 11 page images decoded.
- Mobile menu opened, navigated to Contact, closed again, and did not disable page scrolling.
- Italian/English switch updated the page, service option and form placeholder.
- Contact form validation passed and produced the expected WhatsApp URL and message fields.
- No JavaScript runtime errors were recorded.

**Scope note:** these checks used Chromium headless with mobile viewport/touch emulation and a local server supporting HTTP byte ranges. They are not a physical-device test on iOS Safari; no software can guarantee zero bugs on every browser/device combination.
