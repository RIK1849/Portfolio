# Rutvik Chavda — Security Engineering Portfolio

A responsive portfolio built with **React, Vite and Three.js**. The visual direction is an original digital-forensics workspace: a procedural 3D evidence graph, restrained HUD details, layered panels and tactile depth effects. It does not use a purchased template or external 3D model assets.

## Stack

- React 18 + Vite
- Three.js (procedural 3D scene; no model downloads)
- Plain CSS (responsive layout, depth, motion and reduced-motion support)
- Lucide icons

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

The production files are written to `dist/`.

## Deploy to Vercel from GitHub

1. Create a new GitHub repository and push this project to its `main` branch.
2. In Vercel, choose **Add New → Project** and import that GitHub repository.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Deploy. No environment variables are required.
5. Keep the domain `www.rutvikchavda.com` connected to the new Vercel project, then make the apex/non-www redirect consistent with the canonical URL in `index.html`.

## Before going live

- Add your current résumé PDF at `public/rutvik-chavda-resume.pdf`. The hero résumé link intentionally points to that path; the PDF was not included with the source HTML provided for this build.
- Review the text in `src/App.jsx`, especially role dates, credentials, recognition, and contact details, before publishing.
- The contact form is deliberately **backend-free**. It validates the required fields and opens the visitor's email application with a pre-filled draft addressed to you. No form data is stored or transmitted by this site.
- Update `canonical`, Open Graph, Twitter and JSON-LD URLs in `index.html` if the primary domain changes.
- `public/og-image.png` is the social-sharing preview. Replace it with a branded 1200 × 630 export later if you want to use a custom screenshot.

## Project structure

```text
rutvik-portfolio/
├── public/
│   ├── favicon.svg
│   ├── og-image.png
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── scene.js
│   └── styles.css
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

## Performance and accessibility notes

- Three.js creates the scene from built-in geometries, avoiding large model/texture downloads.
- The 3D renderer caps device pixel ratio, pauses when the canvas is off-screen or the document is hidden, and falls back to CSS visuals when WebGL is unavailable.
- `prefers-reduced-motion` disables scene rotation and reveal motion.
- Navigation, sections, headings, form controls, focus states and skip navigation use semantic HTML.
- `vercel.json` adds baseline browser security headers (MIME sniffing protection, referrer policy, clickjacking protection and a restrictive permissions policy).
- The page is responsive across desktop, tablet and mobile widths.

## Content integrity

The investigation cards describe representative methods and do not claim to disclose customer incidents. Keep only achievements, metrics and credentials that you can substantiate during an interview or background check.
