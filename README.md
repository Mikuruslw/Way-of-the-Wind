# The Legend of Zelda: Adventures Above (Way of the Wind)

## Project Structure
- `index.html` — Main HTML shell and script loader
- `css/styles.css` — Game and Spirit Tracks × Majora's Mask menu styles
- `js/save-and-state.js` — DOM references, logical canvas dimensions, and 3-slot save system
- `js/audio.js` — Web Audio synthesizer, BGM, and SFX loaders
- `js/assets-and-biomes.js` — Game state, biome definitions, and sprite registry
- `js/world-map.js` — World map progression, continuous 2D map engine, and archetypes
- `js/gameplay.js` — Scaling, input handling, update loop, and background cache
- `js/renderer.js` — Pixel-art drawing helpers and main render pipeline
- `js/menus.js` — Menus, level select/shop, settings, start screen, and initialization
- `assets/audio/` — Extracted `.mp3` music and sound effect files
- `assets/images/` — Extracted `.png` and `.jpg` sprites, backgrounds, and maps

## Playing via GitHub Pages
1. Upload all files and folders (`index.html`, `css/`, `js/`, `assets/`, `README.md`) to the `main` branch of your GitHub repository.
2. Go to **Settings → Pages** in your repository, select **Deploy from a branch** (`main` / `/ (root)`), and save.
3. Open your live GitHub Pages URL (`https://<username>.github.io/Way-of-the-Wind/`) to play!

## Updating With Gemini
- Because heavy audio and images live in `assets/`, the code files (`index.html`, `css/`, `js/`) are tiny (~370 KB total).
- For code or UI changes, just upload the specific `js/` or `css/` file(s) (or a small `.zip` of just `index.html`, `css/`, and `js/` without `assets/`), and upload the updated files back to GitHub.
