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
| i18next and react-i18next | Translations |
| Vanilla CSS | Styling |
| React Icons | Icons |
| Three.js | 3D scene |
| Rapier | Physics |

## Project structure

| Path | Contents |
|---|---|
| `src/pages` | The house, which is the only page, and the one shown if the application fails |
| `src/house` | The 3D house: engine, rooms, saved state and controls. See [house.md](house.md) |
| `src/modules` | Pieces shared by the interface, such as the figure image |
| `src/context` | Global state providers |
| `src/logic` | Gift rules and API access |
| `src/intro` | Screens that cover the loading: the opening animation and the blueprint |
| `src/i18n` | Translation setup and English and Spanish text |
| `src/seo` | Site address and head tags |
| `src/styles` | CSS files. The shared letter sizes and radii are in `main.css`, and the colours of the house, in `house.css` |
| `scripts` | What is done at build time, such as prerendering or the weight limits, and the printing of the stamps |
| `public` | Static files served as they are |

This is how data goes from one part to another:

```mermaid
flowchart LR
    api[(AmiiboAPI)] -->|catalog, cached for 24 h| logic[src/logic]
    meteo[(Open-Meteo)] -.->|only with permission| state[src/house/state]
    logic --> context[src/context]
    context --> page[src/pages/House.tsx]
    state <--> page
    page --> ui[src/house/ui]
    page --> engine[src/house/engine]
    engine --> rooms[src/house/rooms]
    storage[(Browser)] <--> logic
    storage <--> state
```

## Providers

There is no router: `src/App.tsx` shows the house at `/` and the Not Found page anywhere else. It composes two providers:

| Provider | Responsibility |
|---|---|
| `MotionProvider` | Reduced-motion preference |
| `AmiiboProvider` | Owned figures, persistence, import and export |

## Gift rules

`src/logic/useGift.ts` handles the two-hour wait, which figure the parcel holds and when it becomes yours. How it is shown is up to the house. The figure is chosen on opening and stays the same until it is claimed, so reloading is not a way to draw again.

## Data

### API

Figure data comes from the community-maintained fork of [AmiiboAPI](https://github.com/8bitDream/AmiiboAPI). The original amiiboapi.com service shut down in January 2026.

Endpoint used: `GET https://amiiboapi.org/api/amiibo/?type=figure`

The full catalog is cached in the browser for 24 hours (`src/logic/utils.ts`). This keeps requests to a minimum and still picks up newly released figures. A figure is identified by `head` plus `tail`, because variants share the same `head`.

### Browser storage

All keys are declared in `src/storageKeys.ts` with the prefix `amiibo-room:7b8ce5f9:`. They hold the collection, the cached catalog, the gift wait, the motion preference, the language and everything about the house. `index.html` repeats the motion and seen-intro keys to use them before the app loads, so they must be changed together. The intro one is in `sessionStorage`.

If the browser does not allow saving, `src/storage.ts` keeps it in memory while the page is open and the house says so. “Erase everything” happens when the page loads again, before anything is read, because the house saves itself on the way out. A new key is erased by itself, but it has to be told in `ui/PrivacyNotice.tsx`, like a new server.

If the saved collection cannot be read, `src/logic/collection.ts` keeps an untouched copy apart, the house opens with what can be saved and the damaged data can be downloaded in Options.

### Export format

An export is `{ app, version, figures, house }` (`src/logic/backup.ts`). `house` holds where each figure is, the achievements, the discoveries, the rooms visited and the records. The old format, an array of figures, is accepted too.

- Every figure must have `head`, `tail`, `name`, `image` and `gameSeries`. Repeated ones are removed.
- An image that is not from the AmiiboAPI project is replaced by its own, so that a file cannot choose which servers the site calls.
- The parts of the house are saved when the page loads again, like “Erase everything”, and their readers, in `src/house/state`, validate them.

## Security and checks

- `vercel.json` sets the security headers. A new server has to be added to `connect-src` or `img-src`, or the browser will block it on the published site. They do not apply in development.
- Inline scripts go with their hash. If one changes, `scripts/securityPolicy.ts` stops the build and says which one to write.
- `.github/workflows/check.yml` runs the lint and the build on every pull request. `.github/dependabot.yml` proposes updates once a month.
- If the application breaks while it is drawn, `src/pages/Crashed.tsx` is shown, where the collection can be exported or everything erased.

## Loading screens

The first time in each session, a van drives along while the app downloads. When the page is ready it hits a pothole, drops a parcel and the road opens to show the page.

On a reload there is the blueprint of the house. The name fills with yellow as the loading goes on and, at the end, the bedroom grows from its place in the blueprint until it takes up the screen.

![The van of the first visit and the blueprint shown on a reload](images/en/loading.webp)

- `index.html` decides which one it is (`data-intro`: `van` or `plan`) and paints the background. With reduced animations it is always the blueprint, which fades out.
- `src/main.tsx` only holds these screens and asks for the rest (`src/mount.tsx`), which `scripts/preloadApp.ts` preloads.
- The blueprint moves on with `advance()`: up to 85% it follows the bytes of the application as they arrive (`src/download.ts`), and the rest is the first room. It never goes back and has no minimum duration.
- `src/download.ts` downloads the files and the `import()` takes them from the cache. That is why `vercel.json` keeps `/assets/` forever: their names change with their content.
- The page calls `uncover()` when it can be seen: the house does it once it is set up.
- Whatever has to wait until the page is visible uses `useIntroPlaying`.
- The van: the drawing is in `src/intro/art.ts`, the motion in `drive.ts`, and the timing and ending in `scene.ts`.
- The blueprint: the drawing is in `src/intro/blueprint.ts`, made from `src/house/plan.ts`, and the progress and ending in `reload.ts`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run stamps` | Prints the stamps of the [achievements](achievements.md#the-stamps) again |

## Build and deployment

`scripts/prerender.ts` generates static HTML for the house at build time, so search engines and link previews get real content:

- `/` is in English and, once open, changes to the visitor's language. `/es/` is always in Spanish. It is the same house, with the same saved data, and choosing a language in Options changes the address.
- A new language is added in `src/i18n/languages.ts` and `src/seo/pages.ts`, and its address in `public/sitemap.xml`.
- `404.html` comes from `scripts/notFoundPage.ts`. It does not load the application.
- Google's crawler has no WebGL: what it reads is the screen shown when there is no 3D, in `src/pages/House.tsx`. That is why it says what the site is.

To keep the first visit light:

- Libraries go in files of their own (`vite.config.ts`), and `scripts/rapierWasm.ts` takes the physics engine out to a `.wasm`. After an update, returning visitors do not download the libraries again.
- Contact shadows (`engine/occlusion.ts`) are only requested at high quality.
- `scripts/weightLimits.ts` stops the build if something goes over its weight limit. If it does, first find out what has grown; raise the limit only on purpose.

The site is deployed on Vercel, and `vercel.json` redirects the old `/house` and `/unlock` addresses to `/`. If the domain changes, update `src/seo/pages.ts`, `public/robots.txt` and `public/sitemap.xml`. Collections stored in the browser do not carry over to a new domain.
