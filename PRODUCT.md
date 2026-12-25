# Product

⬅️ [Back to README](README.md)

🌐 English | [Español](PRODUCT.es.md)

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally:

- **Nintendo fans / casual collectors** who return to the site every couple of hours to open their next gift and grow their Amiibo collection, then place it in the house and open new rooms.
- **Portfolio evaluators** (recruiters, clients, other developers) judging the author's frontend craft: interaction quality, motion, accessibility, and code structure.

The product must work as a genuinely engaging little game first; the craft is what the evaluators see.

## Product Purpose

Amiibo Room simulates the thrill of collecting. Users cannot browse the whole Amiibo catalogue; they earn figures one at a time by opening a parcel, and furnish a 3D house with them. Success means the delivery feels rewarding enough to come back for, and the house feels like something the user owns and is proud of.

## Positioning

Not a catalogue or database viewer: a gacha-style ritual around real Amiibo data. Scarcity (one parcel every two hours) plus a house to explore turn a public API into a personal collection.

## Operating Context

- One page: the house, at `/`.
- Loop: parcel at the door → open it → the figure moves in → wait two hours (browser notification when ready) → place figures and explore.
- Rooms open with the number of figures owned. They hold things to tap, 100 secret achievements, a minigame and a telescope.
- The street, the windows and the roof follow the time of day and, with permission, the local weather. The house dresses up for six festivities.
- Options: language, accessibility, graphics quality, local weather, festive decorations, export and import to JSON, delete the collection or erase everything (with confirmation) and privacy. The credits are on the sign in the street.
- Everything persists in the browser; there are no accounts or backend. If the browser does not allow saving, one can still play.
- Visitors arrive on desktop and mobile browsers.

## Capabilities and Constraints

- Stack: React 19 + TypeScript, Vite, Three.js, Rapier, i18next, vanilla CSS, react-icons. Deployed on Vercel.
- Data: community AmiiboAPI fork (`amiiboapi.org/api/amiibo/?type=figure`, 260 figures in December 2026), cached locally. Collections saved before the API switch lack `imgwebp`, so `image` is the fallback.
- UI languages: English and Spanish. Layouts must tolerate ~30% longer strings.
- Rooms must stay editable one by one. See [docs/house.md](docs/house.md).

## Brand Commitments

- Name: **Amiibo Room**.
- Fan-made project, not affiliated with or endorsed by Nintendo. Nintendo logos and trade dress must not be used as the product's own branding; Amiibo figure images come from the API.
- MIT licensed; the sign in the street carries the license and disclaimer.

## Evidence on Hand

- Figure imagery and metadata from the API.
- No user counts, testimonials, or metrics exist; do not invent any.

## Product Principles

1. **The reveal is the product.** Opening the parcel gets the most care; everything else supports returning to it.
2. **Your collection, not a catalogue.** Only owned figures are shown; ownership should feel personal and accumulated.
3. **Waiting is part of the game.** The cooldown should read as anticipation, never as an error or a blocker.
4. **Craft is visible.** Motion, states, and details are good enough to be judged by professionals.
5. **Honest states.** Loading, network failure, empty, and complete collections each get a clear, recoverable state.

## Accessibility & Inclusion

Accessibility is an explicit priority for this project. Target WCAG 2.2 AA (assumed standard; not formally specified): full keyboard operation including the figures, the parcel and the dialogs, visible focus, sufficient contrast, and all motion respecting `prefers-reduced-motion`.
