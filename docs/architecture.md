# Architecture

⬅️ [Back to README](../README.md)

🌐 English | [Español](architecture.es.md)

Amiibo Room is a single-page application with no backend. Business logic is kept separate from UI components, and global state is shared through React Context.

## Technologies

| Technology | Use |
|---|---|
| React 19 | User interface |
| TypeScript | Static typing |
| Vite | Development server and build |
| React Router | Routing |
| i18next and react-i18next | Translations |
| Vanilla CSS | Styling |
| React Icons | Icons |
| React Confetti | Confetti on unlock |

## Project structure

| Path | Contents |
|---|---|
| `src/pages` | One component per route: Collection, Unlock and Not Found |
| `src/modules` | UI components, such as the room, cards, dialogs and header |
| `src/layouts` | Shared page layout |
| `src/context` | Global state providers |
| `src/logic` | Business hooks and API access |
| `src/i18n` | Translation setup and English and Spanish text |
| `src/seo` | Page addresses and head tags |
| `src/styles` | CSS files |
| `scripts` | Build-time prerendering |
| `public` | Static files served as they are |

## Providers

`src/App.tsx` composes the providers, from the outermost to the innermost:

| Provider | Responsibility |
|---|---|
| `ThemeProvider` | Light and dark mode |
| `MotionProvider` | Reduced-motion preference |
| `AmiiboProvider` | Owned figures, persistence, import and export |
| `FilterProvider` | Search, sorting and active filters |
| `ToastProvider` | Messages shown inside the page |

## Custom hooks

- `useUnlockLogic`: handles the two-hour countdown, picks a random figure you do not own yet, and preloads its image before revealing it.
- `useFilteredCollection`: filters and sorts the collection, memoized with `useMemo`.

## Data

### API

Figure data comes from the community-maintained fork of [AmiiboAPI](https://github.com/8bitDream/AmiiboAPI). The original amiiboapi.com service shut down in January 2026.

Endpoint used: `GET https://amiiboapi.org/api/amiibo/?type=figure`

The full catalog is cached in the browser for 24 hours (`src/logic/utils.ts`). This keeps requests to a minimum and still picks up newly released figures. A figure is identified by `head` plus `tail`, because variants share the same `head`.

### Browser storage

All keys are declared in `src/storageKeys.ts` with the prefix `amiibo-room:7b8ce5f9:`. They hold the collection, the cached catalog, the last unlock time, the notification flag, the theme, the motion preference and the language. `index.html` repeats the theme key to apply dark mode before the app loads, so both must be changed together.

### Export format

An export is a JSON array of figures. On import, every entry must have `head`, `tail`, `name`, `image` and `gameSeries`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

## Build and deployment

`scripts/prerender.ts` generates static HTML for the home, unlock and 404 pages at build time, so search engines and link previews get real content.

The site is deployed on Vercel, with clean URLs configured in `vercel.json`. If the domain changes, update `src/seo/pages.ts`, `public/robots.txt` and `public/sitemap.xml`. Collections stored in the browser do not carry over to a new domain.
