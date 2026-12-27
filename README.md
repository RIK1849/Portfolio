# Rutvik Chavda — Security Engineering Portfolio

A cinematic, responsive security-engineering portfolio with an interactive Three.js particle title, optional original ambient audio, editorial investigation archive, professional experience, verified credentials and recruiter-readable content.

## Stack
- Vite
- Three.js (dynamically imported for the WebGL scene)
- Semantic, server-delivered HTML content
- Responsive CSS with reduced-motion support
- Vanilla JavaScript for interaction and original optional Web Audio ambience

## Run locally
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

Vite outputs production files to `dist/`.

## Deployment
The repository is connected to Vercel:
- Framework preset: Vite
- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `dist`
- Root directory: repository root

The existing custom-domain assignment for `www.rutvikchavda.com` remains in place.

## Performance and accessibility
- Three.js is loaded as a dynamic import, separate from the initial HTML/CSS payload.
- The particle animation pauses when it is outside the viewport or the page is hidden.
- Renderer pixel ratio is capped to avoid excessive GPU load.
- The page honours `prefers-reduced-motion`.
- Ambient sound is off by default and requires explicit user interaction.
- Navigation, headings, experience, credentials and investigation content remain semantic HTML without requiring JavaScript to read.

## Search and recruiter readability
- Canonical URL, title and meta description.
- Open Graph and Twitter preview metadata.
- Person JSON-LD structured data.
- XML sitemap and robots.txt.
- Searchable job titles, skills, employment dates and education.
- Résumé PDF linked from the hero and profile file card.

## Content integrity
Professional experience, recognition and credentials are separated from lab learning and personal practice. Investigation entries describe methods, not undisclosed customer incidents or invented client outcomes. Only confirmed credentials are shown.
