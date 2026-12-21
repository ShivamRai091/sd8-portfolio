# SD8 Portfolio — Floating Digital Worlds

The SD8 core sends light along the bridges to published projects. Click the center logo to send an extra pulse, hover or focus on a project to brighten its route, or select an island to see its details. On a phone, tap a numbered pin or choose a project from the list.

Choose **Pause motion** to freeze the effects. The animation respects the device's reduced motion preference at startup and stops rendering while the map is off screen.

## Upload to GitHub Pages (no build required)

1. Extract this ZIP on your computer.
2. Open your GitHub repository, or create a public repository such as `sd8-portfolio`.
3. Select **Add file → Upload files** and upload the extracted files and the `assets` folder directly to the repository root. Do not upload only the ZIP or place the files inside another directory. Keep `index.html` at the root.
4. Commit the changes to your default branch (usually `main`).
5. Open repository **Settings → Pages**.
6. Under Build and deployment, choose **Deploy from a branch**, then select `main` and `/ (root)`, and save.
7. GitHub will show the published URL once deployment completes, typically `https://YOUR-USERNAME.github.io/sd8-portfolio/`.
8. Open the URL and click the three published islands to test their external links.

If you are replacing an existing portfolio, back it up before uploading the new version. The source uses relative paths and can also be served from a project subdirectory.

## Preview locally

Double-click `index.html` after extraction. No Node.js, npm, database, API keys or server are necessary.

## Current live projects

| Project | Technologies | Live URL |
|---|---|---|
| Blood Donor Finder | PHP, PostgreSQL, HTML, CSS, Docker | https://blood-donor-finder-fc4n.onrender.com/ |
| Smiley Samvad 8.8 V2 | Python, JavaScript, HTML, CSS | https://smiley-samvad-h1jhbj.freebuff.site/ |
| Rai Real Estate MVP | JavaScript, Cloudflare Workers, D1, HTML, CSS | https://rai-real-estate-v2.raish-real-estate.workers.dev/ |

The remaining five themes are illustrative reserved slots, not claims of completed projects or skills. All external applications are hosted separately.

## Update projects and GitHub link

Edit `projects.js` to update your portfolio. Keep each island's ID, x and y coordinates in place because the animation follows the eight paths in the artwork.

- To activate a reserved island, fill in its name, subtitle, description, technologies and liveUrl. Use a complete HTTPS or HTTP URL.
- To temporarily disable a project without removing its URL, add `live: false,` inside that project's object. Remove that property to enable it again.
- Save the file and refresh the page. For GitHub Pages, commit and push the change first. The animation, counts, links, project cards and skills all use the same project list. No network health polling is performed.

## Files

- `index.html` — semantic portfolio page and navigation
- `style.css` — responsive design, neon panels, mobile layout
- `projects.js` — editable data
- `app.js` — project rendering, interactive details, navigation
- `energy.js` — animated light paths, canvas scaling and motion controls
- `assets/sd8-logo.webp` — supplied SD8 logo used in the header, central core and favicon
- `assets/worlds.png` — background illustration
- The original concept image, if present in your repository, is optional. The website uses only the two runtime images listed above.
- `.nojekyll` — disables Jekyll processing on GitHub Pages

The central logo overlays the original illustration. The artwork remains unchanged.
