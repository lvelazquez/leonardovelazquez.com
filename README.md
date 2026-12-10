# leonardovelazquez.com

Professional portfolio site: a selection of projects, an about section and contact links.
Live at [leonardovelazquez.com](https://leonardovelazquez.com).

![Portfolio work section](docs/screenshot.jpg)

## Stack

- Vue 3 (`<script setup>`, TypeScript strict) built with Vite
- Sass for component styles, CSS custom properties for design tokens (`src/styles/tokens.css`)
- Vitest + Vue Test Utils for tests, ESLint (flat config) + Prettier for linting
- Static build deployed to Cloudflare Pages

Project images and the background video are hosted on Cloudinary (see `src/config.ts`).

## Requirements

Node 20.19 or newer (`.nvmrc` pins 22) and npm.

## Getting started

```sh
npm install
npm run dev          # Vite dev server on http://localhost:3000
```

## Scripts

| Script                                | What it does                                       |
| ------------------------------------- | -------------------------------------------------- |
| `npm run dev`                         | Vite dev server with hot reload                    |
| `npm run build`                       | Type-check (`vue-tsc`) then production build to `dist/` |
| `npm run preview`                     | Serve the production build locally                 |
| `npm test` / `npm run test:watch`     | Run the Vitest suite once / in watch mode          |
| `npm run lint` / `npm run lint:fix`   | ESLint                                             |
| `npm run typecheck`                   | `vue-tsc --noEmit` over the app and tests          |
| `npm run format` / `format:check`     | Prettier                                           |

CI (`.github/workflows/ci.yml`) runs lint, format check, typecheck, tests and build on Node 22 and 24.

## Deploying

Every push to `master` builds the site and publishes `dist/` to Cloudflare Pages (project
`leonardovelazquez`) via `.github/workflows/deploy.yml`. The repository needs two Actions secrets,
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. The site is fully static: the contact section is
a mailto link plus LinkedIn and GitHub. Attach `leonardovelazquez.com` under the Pages project's
Custom domains in the Cloudflare dashboard.

Every other branch gets a preview via `.github/workflows/preview.yml`, served at
`https://<branch>.leonardovelazquez.pages.dev` (slashes in the name become hyphens) and marked
`noindex`. Push to the `dev` branch to update `https://dev.leonardovelazquez.com`.

## Accessibility and motion

Skip link, landmarks, a single `h1`, visible focus rings, keyboard-operable
carousel and menu, and AA color contrast in both light and dark (`prefers-color-scheme`) themes.
All animation reads duration and easing from named motion tokens and is disabled under
`prefers-reduced-motion` (the page stays on the video's still first frame).
