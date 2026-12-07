# Rutvik Chavda — Security Engineering Portfolio

A responsive cybersecurity portfolio built with **React, Vite and Three.js**. Its original digital-forensics environment uses nine scroll-reactive procedural 3D artefacts, tactile depth in the interface, pointer-responsive cards and performance-aware rendering.

## Stack

- React 19
- Vite 8
- Three.js 0.187 (procedural 3D scene; no external model downloads)
- Plain CSS with responsive layouts and reduced-motion support

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Create and preview a production build:

```bash
npm run build
npm run preview
```

The production files are written to `dist/`.

## Deploy with Vercel

The repository is configured for a standard Vite deployment:

- Framework preset: **Vite**
- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `dist`
- Root directory: repository root
- Environment variables: none required

A push to `main` should trigger a deployment in the connected Vercel project. Keep the existing custom domain assignment in Vercel; this source change does not require removing or recreating the domain.

## Project structure

```text
Portfolio/
├── public/
│   ├── favicon.svg
│   ├── og-image.svg
│   ├── robots.txt
│   ├── sitemap.xml
│   └── rutvik-chavda-resume.pdf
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

## Site functionality

- Persistent Three.js environment that cross-fades through nine section-specific cybersecurity artefacts.
- Procedural shield, forensic fingerprint, endpoint workstation, investigation graph, detection radar, credential seals, trophy, intelligence terminal and secure-access lock.
- Pointer-responsive 3D tilt on key cards, scroll reveals and a live section HUD.
- Responsive navigation and scroll-aware section state.
- Expandable investigation methodology cards.
- Email copying and a contact form that prepares a message in the visitor's email application.
- SEO metadata, canonical URL, Open Graph/Twitter metadata, Person structured data, sitemap and robots.txt.

The contact form is intentionally backend-free. It does not transmit or store form data; it opens an email draft addressed to the portfolio owner.

## Performance and accessibility

- The Three.js scene is generated from built-in geometry; it does not download external 3D assets.
- The renderer caps device pixel ratio and pauses while the canvas is outside the viewport or the document is hidden.
- The site honours `prefers-reduced-motion`.
- Navigation, sections, headings, focus states and form controls use semantic HTML.

## Content integrity

Investigation cards describe representative methodologies, not confidential customer incidents. Credentials, work dates, achievements and recognition should remain consistent with evidence that can be substantiated during interviews or background checks.
