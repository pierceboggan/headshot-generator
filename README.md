# AI Headshot Studio

A lightweight TypeScript front-end that lets you upload a selfie, choose from professional or playful themes, and call Google's Gemini image generation API to create polished headshots. Perfect for GitHub Pages hosting—just push the repository and enable Pages on the main branch.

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

## Deploying to GitHub Pages

This repository includes a GitHub Actions workflow that automatically deploys the site to GitHub Pages whenever changes land on the `main` branch.

1. Open your repository settings and enable **Pages** with the **GitHub Actions** source.
2. Push to `main` (or trigger the workflow manually via **Actions → Deploy to GitHub Pages → Run workflow**). The action installs dependencies, recompiles TypeScript, and publishes the static assets (`index.html`, `styles`, and the freshly built `dist` folder) to GitHub Pages.
3. Visit the published site using the URL shown in the workflow summary or in the Pages settings panel.

If you prefer to test the Pages bundle locally before pushing, run `npm run build` and ensure the generated assets inside `dist/` load correctly when you open `index.html` in a browser.

## Using the app

1. Grab a Google AI Studio key with access to the Gemini image models (the demo targets `gemini-2.5-flash-image`).
2. Open `index.html` from GitHub Pages (or locally).
3. Drop in your API key, pick a style, upload your selfie, and click **Generate my headshot**.
4. Watch the polished status updates while Gemini works, then use the download button to save the primary result or browse alternates in the gallery.

## Customisation tips

- Update the style dropdown in `index.html` or `src/main.ts` to add more preset vibes.
- Tweak the API payload inside `src/main.ts` if Google changes the Gemini contract.
- Modify the look and feel via `styles/main.css`. The page swaps accent colors automatically based on the selected style (see `body[data-theme="*"]` rules).

## Development notes

- The site is framework-free and pulls in the official `@google/generative-ai` SDK via an import map, so it works on GitHub Pages without bundlers.
- `src/main.ts` contains full TypeScript with strict null checks. `dist/main.js` mirrors the compiled output so GitHub Pages can serve it immediately.
- Remember to keep your Google API key private—it is only sent to Google Gemini to generate your image and is never stored by this app.
