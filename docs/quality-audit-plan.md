# Web quality audit plan

⬅️ [Back to README](../README.md)

🌐 English | [Español](plan-auditoria-calidad.md)

Plan to audit Amiibo Room with the [Web-Quality-Guide](https://github.com/DavidForero22/Web-Quality-Guide) (in Spanish, checked on 2026-10-10). First it sorts which measures apply to the project and why; then it arranges the audit in phases, with what to check, how, and what counts as met.

> This is the plan as it was written. The seven risks of section 5 are already solved in the code; what is left to do about accessibility is in the [statement](accessibility.md).

## 1. Project profile

It decides which measures apply (steps 1 and 2 of the guide, [PRIV-01](https://github.com/DavidForero22/Web-Quality-Guide/blob/master/guia/02-privacidad-cookies-y-comunicaciones.md#11-priv-01-determinar-qué-jurisdicciones-te-aplican)).

| Trait | Value | Consequence |
|---|---|---|
| Sector | `INF` (personal project / portfolio, free game) | No `TIE`, `SUS` or `UGC`: almost all of [03-consumo](https://github.com/DavidForero22/Web-Quality-Guide/blob/master/guia/03-consumo-y-comercio.md) is left out |
| Aimed at minors (`MEN`)? | Not expressly, but the subject (Nintendo, collecting) attracts minors | Review [PRIV-13](https://github.com/DavidForero22/Web-Quality-Guide/blob/master/guia/02-privacidad-cookies-y-comunicaciones.md#41-priv-13-no-pedir-la-edad-a-los-usuarios) and add nothing that asks for data |
| Regions | Author in Spain → `UE/ES`; visitors from any country (English and Spanish) | EU/ES as the base; US, UK and Latin America only for contrast |
| Economic activity | None (no ads, payments or accounts) | [COM-01](https://github.com/DavidForero22/Web-Quality-Guide/blob/master/guia/03-consumo-y-comercio.md#11-com-01-datos-del-negocio-en-la-web) only "depending on conditions" (see §3) |
| Personal data | No backend or accounts. `localStorage` / `sessionStorage` in the browser. Optional geolocation (rounded to 0.1°) sent to Open-Meteo. Requests to `amiiboapi.org` (IP of the visitor) | Privacy and minimum information apply even without a database |
| Third parties | AmiiboAPI (data and images), Open-Meteo (weather), Vercel (hosting). Fonts served with Fontsource from the site's own domain | [PRIV-08](https://github.com/DavidForero22/Web-Quality-Guide/blob/master/guia/02-privacidad-cookies-y-comunicaciones.md#33-priv-08-auditar-sdks-y-servicios-de-terceros) applies; [PRIV-09](https://github.com/DavidForero22/Web-Quality-Guide/blob/master/guia/02-privacidad-cookies-y-comunicaciones.md#34-priv-09-cargar-las-fuentes-de-google-desde-tu-propio-servidor) is probably met already |
| Type of interface | One-page SPA (`/`) with a 3D scene in `<canvas>` (Three.js + Rapier), HTML dialogs, sound, animations, one-key shortcuts | Most of the work is in **accessibility** and **performance** |
| Deployment | Vercel, prerender at build time (`scripts/prerender.ts`), `vercel.json` with cache and redirects | Technical SEO and security are audited in `vercel.json` and in the generated HTML |
| Own commitment | [PRODUCT.md](../PRODUCT.md) sets WCAG 2.2 AA and respect for `prefers-reduced-motion` | Accessibility is a goal, not just an obligation |

## 2. Which measures apply

Key: **Yes** is audited · **Partial** is audited with a reduced scope · **No** is ruled out (with the reason in §3).

| Block | Yes | Partial | No |
|---|---|---|---|
| Accessibility | ACC-02 (as good practice), most of WCAG A/AA (§4.1) | ACC-01, ACC-03 | WCAG 1.2.2–1.2.5 unless there is video with speech; 1.3.5, 3.3.3, 3.3.4, 3.3.7, 3.3.8 (there are no data forms or login) |
| Privacy | PRIV-01, 02, 03, 05, 06, 08, 13 | PRIV-07, PRIV-09 (check), PRIV-17, PRIV-18 | PRIV-04, 10, 11, 12, 14, 15, 16 |
| Consumers | COM-06, COM-08 | COM-01 | COM-02, 03, 04, 05, 07, 09, 10 |
| Intellectual property | PI-01 | PI-04 | PI-02, PI-03 |
| SEO | SEO-01, 03, 04, 05, 06, 07, 08, 09, 12, 13 | SEO-02, SEO-10, SEO-11 | — |
| Performance | REN-01 to REN-07 | — | REN-08, REN-09 (no database) |
| Design and UX | UX-01, UX-02, UX-03 | UX-04 (adapted to "parcel opened") | — |
| Security and operation | SEG-01, SEG-02, SEG-03, SEG-05 | SEG-04 (only the repository and the user's data) | — |
| After launch | POST-02, POST-03 | POST-01 (adapted: import JSON, delete collection) | — |

**Result:** about 75 measures/criteria to audit out of 107. Those of High priority marked ● in `INF` and `UE/ES` go first.

## 3. Measures ruled out or reduced, and why

Writing down what is ruled out is also part of the audit: if the project changes (ads, accounts, donations), they are opened again.

- **COM-02 to COM-05, COM-07, COM-09, COM-10**: nothing is sold, and there are no subscriptions, prices or reviews.
- **COM-01 (Partial)**: the LSSI (Spanish law on online services) applies if there is economic activity. A portfolio with no income probably has none, but a minimum legal notice with who is responsible and a contact is advisable (it is partly on the credits sign already). Review it if donations or advertising are added.
- **PRIV-04, 14, 15, 16**: there are no consent forms, accounts, age or marketing email.
- **PRIV-10, 11, 12**: there is no session recording, Clarity or Meta Pixel. If analytics are added, PRIV-07 and PRIV-08 are opened again.
- **PRIV-07 (Partial)**: the `localStorage` that keeps the collection, the achievements and the preferences is storage needed for a service the user asked for (exempt under art. 22.2 LSSI). It is audited only to **confirm that there is nothing that is not exempt** and that, therefore, no banner is needed.
- **PRIV-17, 18 (Partial)**: without a database, the record of processing comes down to an internal note (what is sent to Open-Meteo and AmiiboAPI). Breaches: only the risk of a compromised script in the bundle.
- **PI-02, PI-03**: no user content is published. Writing on the misted mirror is local and is not shared.
- **PI-04 (Partial)**: there are no photos of real people; check that the textures and "photos" of rooms do not include anyone identifiable.
- **REN-08, REN-09**: there is no database.
- **WCAG 1.3.5, 3.3.3, 3.3.4, 3.3.7, 3.3.8**: there are no fields for personal data, payments or authentication. 3.3.4 is looked at anyway for **Delete collection** and **Import** (they already ask for confirmation).
- **WCAG 1.2.x**: they only apply if the four films of the television or some scene have speech or information given only through audio/video. List them before ruling this out.

## 4. Phases of the audit

Each phase produces a results sheet (§6). The order is meant to put first what is riskiest and cheapest to check.

### Phase 0. Preparation (½ day)

- [ ] Branch `audit/calidad-web` and folder `docs/auditoria/` for evidence (screenshots, Lighthouse reports, axe output).
- [ ] Local production build (`npm run build && npm run preview`) and public URL `https://amiiboroom.vercel.app/` as two test environments.
- [ ] List of screens and states to go through: van intro, blueprint, each room, parcel (closed, opening, revealed, waiting, catalogue unavailable, collection complete), options, drawer, map, achievements, telescope, minigame, 404.
- [ ] List of external resources: open DevTools → Network in a clean session and note each domain and when it is contacted.
- [ ] Tools: Lighthouse/PageSpeed Insights, axe DevTools, WAVE, NVDA (Windows) and VoiceOver (iOS), Colour Contrast Analyser, securityheaders.com, Mozilla Observatory, `npm audit`, a link checker (lychee or similar).

### Phase 1. Privacy and legal (High · 1 day)

| Measure | What to check | Met if |
|---|---|---|
| PRIV-01 | Jurisdictions: EU/ES because of the author; note about visitors from elsewhere | It is written in this document |
| PRIV-03 | What is saved in `localStorage`/`sessionStorage` (`amiibo-room:*` keys) and what goes to third parties; that geolocation is rounded before sending it (`roundCoordinates`) and is only asked for after an action by the user | Nothing is saved or sent that the feature does not need |
| PRIV-02 | There is a privacy text reachable from Options or the sign: who is responsible, what is saved in the browser, who receives the location (Open-Meteo) and the IP (AmiiboAPI, Vercel), no accounts or tracking | It exists, in English and Spanish, linked from the interface and the README |
| PRIV-05 | How users delete their data | Options → Delete explains that achievements and the wait are not deleted; document how to delete everything (site data) or add "Erase everything" |
| PRIV-06 / PRIV-07 | List of all the storage used and its purpose; no third-party cookies | Everything is necessary or a preference that was asked for → no banner; the list goes in the privacy text |
| PRIV-08 | Each third party: what data it receives, when, whether it is essential, its policy | Table in `docs/auditoria/terceros.md`; no third party loads before it is needed |
| PRIV-09 | That no font is requested from `fonts.googleapis.com` / `fonts.gstatic.com` | Network free of Google Fonts |
| PRIV-13 | Neither the age nor data that imply it are asked for | Confirmed |
| PRIV-17 / 18 | Internal note on processing and what to do if a dependency is compromised | Paragraph in `docs/auditoria/` |
| COM-01 | Minimum legal notice (who is responsible, contact) | Present in the credits or in the legal text |
| COM-06 | Dark patterns: the 2 h wait, notifications and achievements do not press or deceive; ask for notification permission only after an action and with a clear way to refuse | No false urgency and no permissions asked for on load |
| COM-08 | No claim that cannot be verified ("260 figures", "the whole collection"…) | The data match the API or are qualified |
| PI-01 | Licences of fonts (OFL), icons (react-icons and their original licences), Three.js, Rapier, N8AO, models/textures/sounds; notice of no affiliation with Nintendo and use of figure images from the API | `public/THIRD_PARTY_NOTICES.txt` complete and up to date with `package.json` and the project's own resources |

### Phase 2. Accessibility (High · 3–4 days)

The 3D scene cannot be accessible on its own: the criterion is that **everything that can be done on the canvas has an equivalent that works with the keyboard and is announced by screen readers**. Go through each state of the list with the keyboard only, with NVDA and with VoiceOver on a phone.

**Framework**

- [ ] **ACC-01**: note that, as a personal project with no economic activity, there is probably no legal obligation (check it against what ACC-01 says about the scope of accessibility rules); the work is done out of the project's own commitment (PRODUCT.md).
- [ ] **ACC-02**: short accessibility statement in `docs/` or in Options: target level, known limits of the 3D scene, a way to report problems (GitHub issues).
- [ ] **ACC-03**: the exported JSON is not a document to be read; the stamp sheet (`npm run stamps`) and any PDF/image that can be downloaded are. Check whether there are any and whether they have an alternative.

**Priority criteria for this project**

| Criterion | Focus in Amiibo Room |
|---|---|
| 1.1.1 Non-text content | `alt` of `FigureImage` with the name of the figure; accessible name of the canvas; react-icons icons with `aria-label` or `aria-hidden` |
| 1.3.1 / 1.3.2 Information, relationships and order | Dialogs with headings, real lists in achievements and drawer; DOM order same as the visual one |
| 1.3.3 Sensory characteristics | Instructions that do not depend on "the red box on the left" or on a sound |
| 1.3.4 Orientation | Works upright and sideways on phones |
| 1.4.1 Use of colour | States (figure held, room locked, achievement won) not only by colour |
| 1.4.2 Audio control | Sounds longer than 3 s can be stopped or silenced on their own |
| 1.4.3 / 1.4.11 Contrast | Text on the dark background `#0d0a0c` and on the scene; edges of buttons and focus ≥ 3:1. Review above all the texts over moving 3D |
| 1.4.4 / 1.4.10 / 1.4.12 Size, reflow, spacing | 200% zoom and 320 px width without losing features; strings 30% longer (PRODUCT.md) |
| 1.4.13 Content on hover or focus | Key hints and tooltips that can be dismissed with `Esc` and stay when hovered |
| 2.1.1 / 2.1.2 Keyboard, no traps | The figures, the parcel, the doors, the minigame, the telescope and the mirror; focus kept only inside the open dialog and released on closing |
| **2.1.4 One-key shortcuts** | `T`, `G`, `C`, `M`, `P` and the shortcuts of each option (last commit). It must be possible to **turn them off or reassign them**, or they must work only with focus on the component. **High risk of not being met** |
| 2.2.1 / 2.2.2 Time and movement | The 2 h countdown is not a limit for finishing a task (fine); animations longer than 5 s (train, weather, intro) can be paused or turned off with "reduce animations" |
| 2.3.1 Flashes | Storm lightning, darkroom flash, achievements: fewer than 3 flashes per second |
| 2.4.1 Bypass blocks | In an SPA with one `<main>`, well-defined landmarks are enough; check that keyboard users reach the main action without going through the whole house |
| 2.4.2 Title | Descriptive `<title>`, also when changing language (`useHead`) |
| 2.4.3 / 2.4.7 / 2.4.11 Focus | Logical order, focus always visible, never covered by the strip of achievements, the map or the fixed notice |
| 2.5.1 / 2.5.7 Gestures and dragging | Dragging figures and turning the camera have a one-tap or button alternative |
| 2.5.2 Pointer cancellation | Actions happen on release, not on press |
| 2.5.3 Label in name | The accessible name starts with the visible text (including the key that buttons now show) |
| 2.5.4 Motion actuation | If anything uses the gyroscope or orientation, it has an alternative and can be turned off |
| 2.5.8 Target size | Touch buttons ≥ 24 × 24 px |
| 3.1.1 / 3.1.2 Language | `lang` of `<html>` changes with i18next (`en`/`es`); names of figures in Japanese or other languages, if any, marked |
| 3.2.1 / 3.2.2 Focus and input | Changing language or graphics quality does not change context without warning |
| 3.2.3 / 3.2.4 / 3.2.6 Consistency | Same controls with the same name in every room; help (Options, guide) always in the same place |
| 3.3.1 / 3.3.2 Errors and labels | Importing an invalid JSON shows a clear error; the mirror and the selectors have labels |
| 4.1.2 Name, role, value | Dialogs with `role="dialog"`, `aria-modal`, name; toggles with `aria-pressed`; minimap and drawer operable |
| 4.1.3 Status messages | Arrival of the parcel, figure revealed, achievement won, "catalogue unavailable" announced with `aria-live` without moving the focus |

**Tests**

- [ ] axe and WAVE in each state (0 critical errors; check the "needs review" ones by hand).
- [ ] Whole route with the keyboard only: open parcel → place figure → change room → options → export/import → delete.
- [ ] Same route with NVDA + Firefox/Chrome and VoiceOver + Safari iOS.
- [ ] System with "reduce motion" and with the site's own option to reduce animations: no big animation plays.
- [ ] 200% and 400% zoom (reflow), Windows high contrast mode (`forced-colors`).

### Phase 3. Performance (High · 2 days)

| Measure | What to check | Goal |
|---|---|---|
| REN-01 | PageSpeed Insights on mobile and desktop for the public URL | Save the report; note the 5 main opportunities |
| REN-02 | Core Web Vitals: LCP, INP, CLS. In a 3D game INP is the most delicate (click → response with physics running) | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 on an average phone |
| REN-03 | Images in `public/`, textures and figure thumbnails (`imgwebp` before `image`); declared dimensions | Modern formats, no oversized textures |
| REN-04 | `vercel.json`: `assets/` immutable (already so); HTML without a long cache; Brotli/gzip compression of Rapier's `.wasm` and of the chunks | Correct headers in `curl -I` |
| REN-05 | Fonts: four Fontsource families; subsets used, `font-display`, preload only the critical one. No third-party JS | Only the weights and subsets needed are downloaded |
| REN-06 | Budget: size of the initial JS (`dist/` weighs 5.8 MB), of the Three/Rapier chunk, and of each room; are rooms loaded on demand? | Budget written down and checked on each build (script or `rollup-plugin-visualizer`) |
| REN-07 | The television films and any video: deferred loading, no autoplay with sound | They are not downloaded until used |
| — | Performance of the scene: FPS on an average phone, automatic graphics quality (`useQuality`), N8AO off on low-end devices, loop paused with the tab hidden | ≥ 30 steady FPS on mid-range devices; 0 work with `document.hidden` |

### Phase 4. SEO (Medium-High · 1 day)

| Measure | What to check |
|---|---|
| SEO-01 / 02 | Ownership in Search Console; URL inspected and indexed |
| SEO-03 / 04 | `sitemap.xml` and `robots.txt` exist and point to the production domain (already there); validate the syntax |
| SEO-05 | The **prerendered** HTML (not only the runtime one) has a unique and descriptive `<title>` and `meta description`; review `dist/index.html` |
| SEO-06 | `<link rel="canonical">` to `https://amiiboroom.vercel.app/`; if there is an own domain in the future, redirect from `vercel.app` |
| SEO-07 | `/house` and `/unlock` return 301 (set up); an address that does not exist returns a **real 404 code** and the `NotFound` page, not 200 with the house |
| SEO-08 | Mobile compatibility test; correct viewport; content that can be indexed even though the scene is a canvas |
| SEO-09 | Structured data `WebSite` / `VideoGame` / `WebApplication` in JSON-LD, validated with the rich results test |
| SEO-10 | English and Spanish share a URL and change by detection. Decide: either leave it so (without hreflang, accepting that Google indexes one language) or create `/es/` and `/en/` with hreflang. Document the decision |
| SEO-11 | There is only one page: check the links to the guide, GitHub and credits |
| SEO-12 | Favicons and manifest icons (already there): check sizes and `manifest.webmanifest` |
| SEO-13 | Open Graph and Twitter Card with `home_social_thumb.webp` 1200 × 630; test with a link preview debugger. Consider a JPG/PNG version, because some services do not accept WebP |

### Phase 5. Security and operation (High · 1 day)

| Measure | What to check | Met if |
|---|---|---|
| SEG-01 | HTTPS (Vercel) and headers: `Content-Security-Policy` (allow `self`, `amiiboapi.org`, `api.open-meteo.com`, `wasm-unsafe-eval` for Rapier and the inline script of `index.html` with a hash), `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (`geolocation=(self)`, the rest denied), `frame-ancestors` | Grade A or higher on securityheaders.com / Observatory, without breaking the scene |
| SEG-02 | No secrets in the repo or the bundle; 2FA on GitHub and Vercel; permissions of the Vercel team | `git log` and `dist/` clean; 2FA on |
| SEG-03 | `npm audit`, dependencies up to date, Dependabot or Renovate on | 0 high vulnerabilities without a reason; automatic updates set up |
| SEG-04 | The code is on GitHub (copy); users' data are only in their browser: check that Export/Import works as a real backup and that the format is backwards compatible (collections without `imgwebp`) | Export → delete → import returns the same collection |
| SEG-05 | Free availability monitor on the URL; capture of JS errors (even if only `window.onerror` to the console or a service without personal data); what happens if AmiiboAPI or Open-Meteo go down | Honest error states (PRODUCT.md §5) and an alert if the site goes down |

### Phase 6. Design, UX and flows (Medium · 1 day)

- [ ] **UX-01**: each state has an obvious main action (open parcel, place figure); check whether the toolbar with shortcuts adds to the load.
- [ ] **UX-02**: colours, typefaces and spacing come from CSS custom properties in `src/styles/`; look for loose values (`#hex`, repeated `px`) and bring them together.
- [ ] **UX-03**: loading of the catalogue, the textures and the telescope (`TelescopeLoader`) with a visible state and no layout shifts.
- [ ] **UX-04** (adapted): the reveal of the figure clearly confirms what has happened and what comes next (the wait).
- [ ] **POST-01** (adapted): try Import with a valid, invalid, empty and old-version JSON; Delete with confirmation and cancellation; notification permission accepted and refused; geolocation accepted, refused and unavailable.

### Phase 7. Closing and maintenance (½ day)

- [ ] **POST-03**: link checker over the README, `docs/`, credits and third-party notices.
- [ ] **POST-02**: copy the calendar of §7 to a pinned issue or to `docs/`.
- [ ] Final report (§6) with the percentage met per block and the list of open problems as GitHub issues.

## 5. Risks already visible

Found while preparing the plan; it is best to confirm them at the start of each phase:

1. **WCAG 2.1.4**: there are many one-key shortcuts and the last commit adds more. Without a way to turn them off or reassign them, the criterion is not met.
2. **Privacy text (PRIV-02)**: the user guide explains that the data live in the browser, but does not mention the location sent to Open-Meteo or the IP that AmiiboAPI and Vercel receive.
3. **Incomplete deletion (PRIV-05)**: "Delete" does not remove the achievements or the wait; explain it or add "Erase everything".
4. **Security headers (SEG-01)**: `vercel.json` only defines cache; there is no explicit CSP or HSTS.
5. **Real 404 (SEO-07)**: confirm that Vercel does not rewrite everything to `index.html` with code 200.
6. **Weight of the bundle (REN-06)**: 5.8 MB in `dist/`; measure how much is initial load and how much is requested on demand.
7. **hreflang (SEO-10)**: two languages at one URL; decision pending.

## 6. How to record the results

One table per phase in `docs/auditoria/resultados.md`:

| ID | Status | Evidence | Action | Issue |
|---|---|---|---|---|
| WCAG 2.1.4 | ❌ Not met | Screenshot of the shortcuts in Options | Add the option "One-key shortcuts" | #… |
| SEO-03 | ✅ Met | `public/sitemap.xml` | — | — |
| COM-04 | ➖ Does not apply | No sales (§3) | — | — |

Statuses: ✅ Met · ⚠️ Partly met · ❌ Not met · ➖ Does not apply.

**Goal:** 100% of the **High** priority measures that apply at ✅ or at ⚠️ with a plan, and at least 80% of those of **Medium** priority.

## 7. Review calendar (POST-02)

| When | What |
|---|---|
| On each deployment | `npm run lint && npm run build`; keyboard run through the main flow; lab Lighthouse and bundle budget; that no new domains appear in Network |
| Weekly | Alerts from Dependabot and from the availability monitor |
| Monthly | Search Console; Core Web Vitals field data; broken links |
| Quarterly | axe pass in every state; review of third parties and of the privacy text; contrast of new rooms |
| When adding a room or feature | Phases 2 and 3 on what is new; if it adds third parties, storage or analytics, the whole of Phase 1 |
| Yearly | Read [11-correcciones-y-verificacion](https://github.com/DavidForero22/Web-Quality-Guide/blob/master/guia/11-correcciones-y-verificacion.md) of the guide again, in case rules have changed |

## 8. Estimate

| Phase | Effort |
|---|---|
| 0. Preparation | ½ day |
| 1. Privacy and legal | 1 day |
| 2. Accessibility | 3–4 days |
| 3. Performance | 2 days |
| 4. SEO | 1 day |
| 5. Security | 1 day |
| 6. UX and flows | 1 day |
| 7. Closing | ½ day |
| **Total audit** | **10–11 days** (not counting the fixes) |
