# Display Banner

A configurable text banner with an image, GIF, or video background, shown in a resizable, chrome-hideable window — handy for split-screen setups, streams, or always-visible announcements.

## Features

- **Text** — custom message, font family, weight, style, color, and alignment
- **Sizing** — responsive (scales with window width) or fixed pixel size
- **Effects** — steady, marquee scroll, flash, fade pulse, glow pulse, bounce, typewriter
- **Background** — built-in themes, solid color, image/GIF, or looping video, with cover/contain/stretch fit and a darken overlay
- **Window** — custom width/height, optional always-on-top, and a toggleable title bar for a clean overlay look
- **Live preview** in the control panel before presenting
- Settings persist between launches

## Requirements

- [Node.js](https://nodejs.org/) and npm

## Setup

```bash
npm install
```

## Usage

```bash
npm start
```

This opens the **Banner Control Panel**. Configure your text, effect, and background, preview it live, then click **Present** to open the banner in its own window.

## Building distributables

```bash
npm run dist       # current platform
npm run dist:win   # Windows (nsis + portable)
npm run dist:mac   # macOS (dmg + zip)
```

Output is written to `dist/`.

## Tech stack

- [Electron](https://www.electronjs.org/)
- [electron-builder](https://www.electron.build/)
- [Fontsource Inter](https://fontsource.org/fonts/inter)

## Mobile companion

[`mobile/`](mobile) is a minimalist, dependency-free web version for phones: message + theme, then full-screen marquee. See [`mobile/README.md`](mobile/README.md) for Vercel deployment steps.
