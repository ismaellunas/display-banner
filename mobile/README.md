# Display Banner — Mobile

A minimalist mobile companion to the desktop Display Banner app: type a message, pick a theme and scroll speed, tap **Show**, and the phone becomes a full-screen scrolling marquee banner. No build step — plain HTML/CSS/JS, installable as a home-screen app (PWA).

## Deploy to Vercel

1. In Vercel, **Add New → Project**, import this repo.
2. Set **Root Directory** to `mobile`.
3. Framework preset: **Other** (static site). No build command needed.
4. Deploy.

## Install on a phone

Once deployed, open the Vercel URL in the phone's browser:

- **iOS (Safari):** Share icon → **Add to Home Screen**.
- **Android (Chrome):** menu (⋮) → **Add to Home screen** / **Install app** (Chrome may also show an install banner automatically).

It then opens full-screen from the home screen icon like a native app, and keeps working offline after the first load.

## Local preview

```bash
npx serve mobile
```

or just open `mobile/index.html` in a browser.

## Notes

- Message, theme, and speed are saved to the browser's `localStorage`, so the last banner reopens on return visits.
- Tap the banner (or the &times; button, or the phone's back button) to return to the editor.
- True full-screen (hiding browser chrome) depends on the browser's Fullscreen API support; once installed as a home-screen app it runs full-screen regardless.
