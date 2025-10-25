# Google Nano Banana Headshot Studio

A lightweight TypeScript front-end that lets you upload a selfie, choose a vibe (professional, retro 80s, vacation, 1800s portrait, cyberpunk, etc.), and call Google's Nano Banana image generation API to create a themed headshot. Perfect for GitHub Pages hosting—just push the repository and enable Pages on the main branch.

## Getting started

1. **Install dependencies** (only needed if you want to recompile the TypeScript):
   ```bash
   npm install
   ```

2. **Build the site** (outputs to `dist/main.js`):
   ```bash
   npm run build
   ```

3. Serve the root folder with any static server or publish the repository via GitHub Pages. The compiled JavaScript already lives in `dist/main.js`, so Pages can serve it without additional steps.

## Using the app

1. Grab a Google API key with access to the Nano Banana headshot model.
2. Open `index.html` from GitHub Pages (or locally).
3. Drop in your API key, pick a style, upload your selfie, and click **Generate my headshot**.
4. Watch the playful status updates while Nano Banana works, then grab the primary result or any alternates from the gallery.

## Customisation tips

- Update the style dropdown in `index.html` or `src/main.ts` to add more preset vibes.
- Tweak the API payload inside `src/main.ts` if Google changes the Nano Banana contract.
- Modify the look and feel via `styles/main.css`. The page swaps accent colors automatically based on the selected style (see `body[data-theme="*"]` rules).

## Development notes

- The site is framework-free and only depends on the browser Fetch API.
- `src/main.ts` contains full TypeScript with strict null checks. `dist/main.js` mirrors the compiled output so GitHub Pages can serve it immediately.
- Remember to keep your Google API key private—it's never persisted by this app.
