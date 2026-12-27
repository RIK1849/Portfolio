# Rutvik Chavda — Security Engineering Portfolio

A responsive, single-page portfolio for endpoint security engineering, investigations and defensive security. The visual direction is editorial and minimal: oversized typography, muted colour, deliberate motion and a custom interactive 3D network visual.

## Stack

- Semantic HTML
- CSS (responsive layout, reduced-motion support and scroll reveals)
- Vanilla JavaScript and Canvas 2D for the interactive 3D-style network scene
- Vite for local development and production builds

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Build and preview the production site:

```bash
npm run build
npm run preview
```

The production files are written to `dist/`.

## Vercel deployment

The existing repository is configured for Vite. Use these settings if the project needs to be reconfigured:

- Framework preset: **Vite**
- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `dist`
- Root directory: repository root
- Environment variables: none

Deployments from the `main` branch are expected to publish through the connected Vercel project. Keep the existing `www.rutvikchavda.com` custom-domain assignment and DNS configuration in place.

## Content integrity

Professional experience is kept separate from personal learning and lab practice. The website does not publish customer names, case data or confidential operational details. Add public credential-verification links and sanitised investigation write-ups only when they are available.

## Main files

- `index.html` — page content and SEO metadata
- `styles.css` — visual system and responsive styling
- `main.js` — interactive network visual and UI behaviour
- `public/favicon.svg` — site icon
- `public/og-image.svg` — social sharing preview
- `vercel.json` — response security headers