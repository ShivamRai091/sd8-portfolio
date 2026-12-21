# SD8 Portfolio — Floating Digital Worlds

A static, responsive eight-world portfolio based on the selected illustrated design. It has three published projects and five reserved worlds. The illustration is a locally stored image; labels, navigation, technology information, dialogs and external links are real HTML elements, not part of the image.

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

Edit `projects.js`. Each world has a unique number (1–8), theme, name, description, technology list, external URL and artwork label coordinates. To publish a reserved world, enter its real project data and URL. The counts, cards, skills, details and technology strip update automatically. Set `githubUrl` to your actual GitHub profile if needed.

## Files

- `index.html` — semantic portfolio page and navigation
- `style.css` — responsive design, neon panels, mobile layout
- `projects.js` — editable data
- `app.js` — project rendering, interactive details, navigation
- `assets/worlds.png` — generated, text-free portfolio artwork based on your chosen reference
- `assets/design-reference.png` — original selected concept image (not shown on the live website)
- `.nojekyll` — disables Jekyll processing on GitHub Pages

The logo in the header is styled text; the central emblem belongs to the illustration. The visual artwork is static, while interface controls are interactive. The project websites' availability depends on their respective hosts.
