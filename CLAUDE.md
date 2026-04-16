# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A vanilla HTML/CSS/JS turntable music player. No build step, no bundler, no dependencies. Open `index.html` directly in a browser.

## Architecture

Three files, no frameworks:

- **`index.html`** — static structure only; no logic. All interactive elements have IDs referenced by `app.js`.
- **`style.css`** — all visuals and animations. The tonearm geometry is calculated mathematically (see comments in the tonearm section).
- **`app.js`** — all playback logic. Manages a single `Audio` object, a `songs[]` array, and DOM class toggling to drive CSS animations.

### How animations work

State is communicated from JS to CSS purely via class toggling:

- `.vinyl.playing` → `animation-play-state: running` (record spins)
- `.tonearm-arm.playing` → `transform: rotate(25deg)` (arm over record; default is `rotate(60deg)` = rest)

### Tonearm geometry

The pivot (`transform-origin: right center`) sits at the right edge of `.tonearm-arm`. The arm extends leftward. All rotation angles were derived analytically — do not change them by trial and error. The key constants in `style.css` are documented in the comment block above `.rest-post`:

- Plinth: 580 × 340 px
- Record center: (180, 170) | vinyl radius: 124 px | label radius: 44 px  
- Pivot: x=460, y=60 (`.tonearm-pivot-point`: `right:120px; top:40px`)
- Effective arm length: 260 px (container width 274 px, headshell center at x=14)
- Play angle `rotate(25°)` → needle tip ≈ (224, 170), ~44 px from disc center (label edge)
- Rest angle `rotate(60°)` → needle tip ≈ (330, 285), outside platter, inside plinth

If you change the plinth size, record position, or arm length, recalculate angles with:
```
tip_x = pivot_x - arm_eff * cos(θ)
tip_y = pivot_y + arm_eff * sin(θ)
distance_to_center = sqrt((tip_x - 180)² + (tip_y - 170)²)
```

### Adding / changing songs

Edit the `songs` array at the top of `app.js`. Each entry needs `title`, `artist`, and `url` (any publicly accessible MP3). Current songs use `soundhelix.com` demo tracks.

### Range input styling

Progress and volume bars are styled via inline `background` set by `updateRangeTrack()` in `app.js` — CSS class rules for these inputs are overridden at runtime. The fill color tracks the thumb position.
