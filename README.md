# Reda Daalabi — Portfolio

A playful, interactive 3D portfolio for Reda Daalabi, inspired by the feel of [bruno-simon.com](https://bruno-simon.com).

Built with **Vite + Three.js** as a static site (no backend).

## Features

- Interactive 3D scene (drag to look around, scroll to zoom)
- Portfolio panel with About, Projects, and Contact sections
- Downloadable CV
- Contact form (opens the visitor's email app)
- Responsive layout (desktop and mobile)

## Getting started

### Install

```bash
npm install
```

### Build

```bash
npm run build
```

The production files are generated in `dist/`.

### Preview locally

Serve the `dist/` folder with any static web server, for example:

```bash
npx serve dist
```

Then open the URL shown in the terminal (usually `http://localhost:3000`).

> Note: Opening `index.html` directly from disk may not work correctly because the site uses ES modules and asset paths meant to be served over HTTP.

## Project structure

- `index.html` — page markup
- `src/main.js` — Three.js scene and UI interactions
- `src/style.css` — styles
- `public/` — static assets (e.g. the CV PDF)
- `dist/` — production build output (generated)

## Customize

- Update personal info, links, and projects in `index.html`.
- Adjust the 3D scene in `src/main.js`.
- Adjust colors and layout in `src/style.css`.

## Deploy

Because this is a static site, you can deploy the `dist/` folder to any static host (Vercel, Netlify, GitHub Pages, etc.).

For Vercel:
1. Push this project to GitHub.
2. Import the repo in Vercel.
3. Set the build command to `npm run build` and the output directory to `dist`.

## Credits

- Interactive 3D portfolio inspiration: [Bruno Simon](https://bruno-simon.com)
- Built by/for Reda Daalabi
