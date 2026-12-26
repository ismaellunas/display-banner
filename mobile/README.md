# Display Banner — Mobile

A minimalist mobile companion to the desktop Display Banner app: type a message, pick a theme, tap **Show**, and the phone becomes a full-screen scrolling marquee banner. No build step — plain HTML/CSS/JS.

## Deploy to Vercel

1. In Vercel, **Add New → Project**, import this repo.
2. Set **Root Directory** to `mobile`.
3. Framework preset: **Other** (static site). No build command needed.
4. Deploy.

## Local preview

```bash
npx serve mobile
```

or just open `mobile/index.html` in a browser.

## Notes

- Message and theme are saved to the browser's `localStorage`, so the last banner reopens on return visits.
- Tap the banner (or the &times; button, or the phone's back button) to return to the editor.
- True full-screen (hiding browser chrome) depends on the mobile browser's Fullscreen API support; the banner always fills the viewport regardless.
