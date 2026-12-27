# Rutvik Chavda — Security Engineering Portfolio

A responsive, single-page portfolio for endpoint security engineering, investigations and defensive security. The design uses editorial typography, a restrained dark palette, subtle motion and an interactive Canvas-based 3D network scene.

## Stack
- Semantic HTML
- Responsive CSS embedded in `index.html`
- Vanilla JavaScript and Canvas 2D for the interactive network visual
- Vite for local development and production builds

## Local development
Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Build and preview:

```bash
npm run build
npm run preview
```

Vite writes production files to `dist/`.

## Vercel
The repository uses the existing Vite project configuration:
- Framework preset: Vite
- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `dist`
- Root directory: repository root
- Environment variables: none

Keep the existing `www.rutvikchavda.com` custom-domain assignment and DNS configuration in place. A push to `main` should publish through the existing Vercel Git integration when it is connected.

## Content integrity
Professional experience is kept separate from personal learning and lab practice. No customer names, case data or confidential operational details are published. Add credential-verification links and sanitised investigation write-ups only when available.
