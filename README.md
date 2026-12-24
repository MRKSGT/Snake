# Pocket Snake

A small, touch-first Snake game designed for iPhone Safari and Home Screen use.

## Features
- Swipe controls plus on-screen directional buttons
- Pause, resume and restart
- Increasing speed as your score grows
- Locally saved personal best using browser storage
- Optional simple sound effects
- Offline caching after the first successful load

## Important: hosting is required for the Home Screen/offline-app route
For iPhone's Add to Home Screen experience and service-worker offline caching, serve these files from an HTTPS website. GitHub Pages is one free option.

### Publish with GitHub Pages
1. On a computer, sign in to GitHub and create a new **public** repository named `pocket-snake`.
2. Upload all files and the `icons` folder from this project ZIP to the repository's root.
3. In the repository, open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
5. Wait for GitHub Pages to publish. Your address will look like `https://YOUR-USERNAME.github.io/pocket-snake/`.

### Add it to your iPhone
1. Open the published HTTPS address in Safari (not an in-app browser).
2. Wait for the game to load fully once while online.
3. Tap Share → **Add to Home Screen**.
4. Enable **Open as Web App** if iOS shows that option, then tap Add.
5. Launch Pocket Snake from the new Home Screen icon. Open it once more while online if needed so the offline cache is installed.

After the first successful load and cache installation, the game files are available offline. Your best score is stored on that iPhone/browser installation. Clearing website data can remove it.

## Controls
- Swipe on the board to turn.
- Or use the directional pad below the board.
- Pause/resume with the Pause button.
- Space bar pauses when testing on a computer.

## Project files
- `index.html` — app structure
- `style.css` — responsive visual styling
- `game.js` — Snake rules, controls and score handling
- `manifest.json` — Home Screen app metadata
- `service-worker.js` — offline cache
