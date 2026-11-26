# Rutvik Chavda — Particle Morph Cybersecurity Portfolio

A responsive, single-page cybersecurity portfolio. One scroll-linked particle system morphs through eight visual stages: identity, defence shield, endpoint laptop, investigation process tree, network globe, credentials, recognition trophy and contact typography.

## Files in this release

- `index.html` — complete website, responsive styling and interaction code.
- `rutvik-chavda-resume.pdf` — résumé opened by the Download résumé actions.
- `og-preview.png` — 1200 × 630 social-sharing preview.
- `favicon.svg` — browser-tab icon.
- `robots.txt` and `sitemap.xml` — search-engine discovery.
- `CNAME` — custom domain reference for GitHub Pages (`rutvikchavda.com`). Vercel uses its own domain settings; this file is harmless there.
- `.nojekyll` — static-site marker, primarily for GitHub Pages.

All site files belong in the repository root, at the same level as `index.html`. There is no npm install or build step.

## Recommended deployment: existing Vercel project connected to GitHub

The supplied repository screenshot shows a Vercel production deployment connected to the `Portfolio` repository. For that setup:

1. Extract this ZIP on your computer.
2. Open the existing GitHub repository `RIK1849/Portfolio` on the `main` branch.
3. Choose **Add file → Upload files**.
4. Upload every item inside the extracted folder directly to the repository root. Include hidden `.nojekyll`; replace the existing `index.html`, résumé and preview image when prompted. Do not upload the ZIP or containing folder.
5. Commit directly to `main` with a message such as `Fix particle title layout across viewports`.
6. Open the linked Vercel project and check **Deployments**. The new commit should trigger a Production deployment. Wait for its status to become **Ready**, then open the production URL and hard-refresh it.
7. For `rutvikchavda.com`, open the Vercel project **Settings → Domains**, add the domain and follow the exact DNS records Vercel displays. Do not substitute GitHub Pages DNS records for Vercel's instructions.

If the Vercel project is not linked to this repository, import `RIK1849/Portfolio` into Vercel, choose the **Other** framework preset, leave the build command empty, and use the repository root as the output directory.

## Alternative: GitHub Pages

Use this only if you choose GitHub Pages rather than the existing Vercel deployment:

1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch `main` and folder `/(root)`, then save.
4. Configure the custom domain `rutvikchavda.com` in the Pages settings and follow GitHub's current DNS guidance. The included `CNAME` file is for this deployment mode.

Do not configure two hosting providers to serve the same custom domain at the same time. Choose Vercel or GitHub Pages as the production host.

## Local preview

From this directory, run:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Runtime and compatibility notes

- The full particle renderer imports Three.js `0.160.0` from pinned jsDelivr and unpkg ES-module URLs. The second CDN is a fallback if the first cannot be reached.
- The full 3D shader requires internet access and browser WebGL support. If both CDN loads fail or WebGL cannot initialize, the built-in Canvas 2D particle renderer takes over. The page content, navigation, résumé and contact links remain available in fallback mode.
- Manrope, Space Grotesk and DM Mono are loaded from Google Fonts. If fonts cannot load, system font fallbacks are used.
- The contact actions open a pre-addressed Gmail compose window. Separate `mailto:` and `tel:` links are provided. Copy Email uses the Clipboard API with a fallback. There is no backend and the site does not collect or store messages.

## Verification performed for this release

- Chromium responsive checks at 320, 360, 390, 514, 768, 820, 1024, 1280, 1366, 1440 and 1920 CSS pixels wide.
- No horizontal overflow detected at those tested viewport sizes.
- The overlapping identity/chapter annotation was removed from the markup; particle positioning was revised for tablet and desktop layouts.
- Mobile menu open/close, in-page anchors, résumé path and all eight scene labels were checked.
- The final contact morph was checked at the bottom of the page.
- The Canvas 2D fallback was exercised with external Three.js/font requests blocked. Full WebGL rendering could not be independently tested in this execution environment; verify it once on the live HTTPS site in current Chrome/Edge and Safari.

These tests cover the tested Chromium viewport sizes; they cannot guarantee identical performance on every physical device, browser, GPU or network.

## Content

Profile details and credential names/statuses were prepared from the résumé and LinkedIn export supplied for this portfolio. Course-completion items are excluded from the professional certification list. CEH v13 is labelled **In Progress**. Review the résumé download and profile content once after deployment.
