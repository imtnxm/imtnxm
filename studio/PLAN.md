# Pitch Studio: build plan

A small visual editor for producing **showcase websites** for local businesses, fast. Pick a niche
template, fill a short form or click elements on a live canvas to change text, images, colours, fonts and
animation, then export a static site (HTML, CSS, a little JS) to a folder on your computer. The showcase is
for pitching: the quote form does not submit. When a client pays, Claude Code turns the project into the
real, functional site.

**Everything is local.** The Studio runs on your own computer, stores projects as plain folders on your disk,
and never uploads, publishes or shares anything. If you decide someone should see a showcase, you publish the
exported folder yourself with a host of your choice, and take it down after they have seen it (section 10).

Status: plan only. Nothing in this document is built yet. It builds on `kitchen-template/`, which already
contains a working renderer, theme maths, image pipeline, quote funnel and five colour themes.

---

## 0. The decisions that matter most

| # | Decision | Why |
| --- | --- | --- |
| 1 | **Structured editing, not a free-form canvas.** Click, inline-edit, drag images onto slots, drag sections up and down, switch section variants. No pixel positioning. | Free positioning is what makes Webflow and Framer years of work, and it breaks mobile layouts and the conversion structure that is the product. Structured editing ships in weeks and every output stays responsive and on-strategy. |
| 2 | **One renderer for everything.** The same `engine` renders the editor canvas, the exported showcase and the production build. | No drift between what you see, what the client sees and what ships. The existing `kitchen-template/src/render.js` becomes this engine. |
| 3 | **Fully local. Nothing is ever published from the app.** One command (`npm run studio`) starts a tiny server on `127.0.0.1` and opens the editor in your browser. Projects are plain folders on disk (`studio-data/projects/<business>/project.json` + `images/`). Exports go to `studio-data/exports/`. | You stay in control of who sees what. Zero hosting cost, no accounts, works offline. Plain folders are easy to back up, and Claude Code can read a project straight from disk when it is time to build the real site, with no export step and very few tokens. |
| 4 | **Content is JSON, not HTML.** A project is `project.json` + images. | Claude reads and edits small JSON instead of big HTML, which keeps token costs low for template updates and production builds. |
| 5 | **Motion (MIT) for animation, not GSAP.** | GSAP is free but under a proprietary licence that reportedly prohibits use in no-code visual animation tools competing with Webflow. That is close to what this app is. Motion is MIT, small, and covers every preset below. |
| 6 | **Palettes come from the client's own logo and photos first.** Built-in generator and curated palettes next, an external API last. | Extraction is free, offline and on-brand. Colormind is non-commercial only and plain HTTP. Color Hunt and Coolors have no confirmed public API. The Color API (free, no key) is a nice optional extra. |
| 7 | **Curated Google Fonts, stored locally.** About 60 fonts and 25 tested pairings are downloaded once at install (Google Fonts are OFL-licensed, so self-hosting is allowed) and copied into each export. | No API key, works offline, and exported showcases make no requests to Google. The full Google catalogue is an optional setting that needs your own free API key. |
| 8 | **Guardrails over freedom.** Contrast auto-check, required alt text, "unverified claim" flags, placeholder detection. | The user is selling "conversion-focused". The tool should make it hard to ship something that is not. |

---

## 1. Product definition

**User:** you (and later, maybe assistants) producing 5 to 20 pitch sites a week.
**Job:** turn "a business on Google Maps with a weak site" into "a link I can send them" in under 10 minutes.

**In scope (v1 to v3)**
- Categories (niches) containing templates. Starting with one: Kitchen renovation.
- Form-based editing (a wizard plus an inspector) and canvas-based editing (click to select, inline text).
- Text, logo, colours, fonts, images, section order, section visibility, section variants, animation style.
- Device preview: desktop, tablet, mobile.
- Export a showcase as a folder (and a zip of it) on your computer.
- A project library with simple pipeline status (draft, sent, won, lost).
- Handoff package so Claude Code can build the functional site cheaply.

**Out of scope (on purpose)**
- Free-form positioning, custom layouts, arbitrary new pages.
- Working forms, CMS, blogs, e-commerce, logins in showcase sites.
- Multi-user collaboration, comments, roles.
- Publishing, hosting, share links, uploads or analytics of any kind. The app never sends a showcase anywhere.

---

## 2. Core workflows

**A. New pitch (target: 3 minutes)**
1. Library, then **New project**. Pick category, then template.
2. **Quick-start wizard** (one screen): business name, city, state, phone, upload logo, drop 3 to 6 photos.
3. The app extracts a palette from the logo, picks a font pairing, fills all copy with `{city}` / `{name}`,
   places photos, and opens the canvas.

**B. Fine-tune on the canvas (target: 5 minutes)**
- Click any text and edit it inline. Click an image to replace, crop or set its focal point. Drag a photo
  from the desktop onto any image slot.
- Left panel: drag sections to reorder, toggle visibility with the eye icon, switch variants.
- Right panel (inspector): every field for the selected element, as a form.
- Top bar: device toggle, undo/redo, Theme, Checks (warnings count), Export.

**C. Export (stays on your computer)**
- **Export showcase**: writes `studio-data/exports/<business>-showcase/` (and a `.zip` of it) with
  `index.html`, `quote.html`, `css/`, `js/`, `fonts/`, `images/`. Demo-mode form, noindex, optional
  "design preview" bar. Double-click `index.html` to view it offline.
- **Open folder** button reveals it in Finder or Explorer. What happens next is your decision (section 10).

**D. Client says yes, so build the real site (Claude Code)**
- The project folder already is the handoff: `project.json`, images and an auto-written `HANDOFF.md`.
  Tell Claude Code: "Build production for studio-data/projects/slate." It runs the CLI build with the form
  endpoint and domain filled in. The whole site is generated by code, and Claude only wires the functional parts.

**E. Update a template (Claude Code)**
- "Update the kitchen template: add a variant of the hero with a full-bleed image." Claude edits one section
  file plus its schema, bumps the template version, and adds a migration if needed. Existing projects keep working.

---

## 3. Concept model

```
Category (Kitchen renovation)
 └─ Template (kitchen-classic v1.2.0)
     ├─ theme defaults   colours, fonts, radius, motion preset
     ├─ section library  hero, trust, services, gallery, process, expect, reviews, faq, cta, footer
     │   └─ each section type: fields schema + 1..3 variants + default content
     └─ default page     ordered list of section instances

Project (one per business)
 ├─ templateId + templateVersion
 ├─ business   name, city, state, phone, email, licence, claims{}, proof{}
 ├─ theme      tokens (colours, typography roles, radius, motion)
 ├─ sections[] {id, type, variant, hidden, props}
 ├─ assets     logo + images (files in the project's images/ folder, referenced by id)
 └─ meta       status, notes, follow-up date, createdAt, updatedAt
```

**Key rule:** sections reference business data through tokens (`{name}`, `{city}`, `{phone}`), so changing the
business name once updates every heading, button and footer.

### `project.json` shape (abridged)

```json
{
  "schema": 1,
  "template": { "id": "kitchen-classic", "version": "1.2.0" },
  "business": { "name": "Slate Kitchen Renovations", "city": "Brisbane", "state": "QLD",
                "phone": "", "email": "", "licence": "", "claims": { "licensed": true, "insured": true },
                "proof": { "rating": "", "reviewCount": "" } },
  "theme": {
    "colors": { "primary": "#2E3A42", "accent": "#9C6B3F", "background": "#F4F5F4", "text": "#1E272D" },
    "type": { "display": "Archivo", "body": "Inter",
              "roles": { "h1": { "font": "display", "weight": 780, "size": "clamp(2.3rem,4.1vw,3.6rem)", "tracking": "-0.02em" },
                         "h2": {}, "h3": {}, "body": {}, "eyebrow": {}, "button": {} } },
    "radius": "6px", "density": "comfortable", "motion": "subtle-rise"
  },
  "sections": [
    { "id": "s1", "type": "hero", "variant": "split", "hidden": false,
      "props": { "headline": "Your {city} kitchen, designed in detail and *built without the drama.*",
                 "image": "asset:img_7f3a", "focal": [0.5, 0.42] } }
  ],
  "assets": { "logo": "asset:logo_91c2", "img_7f3a": { "alt": "Matte cabinetry with a stone island" } }
}
```

The existing `kitchen-template/clients/*/client.json` files map onto this with a small converter, so nothing
already built is lost.

---

## 4. Architecture

```mermaid
flowchart LR
  subgraph PC["Your computer (nothing leaves it)"]
    subgraph Studio["Studio UI (React, in your browser at 127.0.0.1)"]
      UI["Panels: Layers · Inspector · Theme · Checks"] --> Store["Store (Zustand + undo history)"]
      Store --> Engine1["engine.render(project, mode=edit)"]
      Engine1 --> Frame["Canvas iframe (morphdom patch)"]
      Frame -- "postMessage: select / inline edit / drop image" --> Store
    end
    Store <--> Server["Local server (Node, 127.0.0.1 only)"]
    Server <--> Disk[("studio-data/projects/<business>/ project.json + images/")]
    Server --> Exports[("studio-data/exports/<business>-showcase/ + .zip")]
    Disk --> Claude["Claude Code: production build via CLI"]
    Templates[("packages/templates")] --> Engine1
  end
  Exports -. "only if YOU decide: manual upload, then delete" .-> Host["Any static host"]
```

### Repository layout (monorepo)

```
/packages/engine        isomorphic renderer + schemas + theme maths (from kitchen-template/src)
/packages/templates     kitchen-classic/ (manifest, sections, css, defaults, thumbnails)
/apps/studio            the editor UI (Vite + React + TypeScript)
/apps/studio-server     tiny local Node server: reads/writes project folders, encodes images, writes exports
/apps/cli               build.js / new.js (today's kitchen-template CLI, using packages/engine)
/studio-data            your projects and exports (git-ignored by default; your call whether to version it)
```

### Stack

| Need | Choice | Reason |
| --- | --- | --- |
| App | Vite + React + TypeScript | Mature, fast, and the most familiar to Claude Code, so later changes stay cheap |
| UI primitives | Radix UI + Tailwind | Accessible popovers, dialogs and tabs without building them |
| State + undo | Zustand + `zundo` | Tiny, with built-in temporal undo/redo |
| Drag and drop | `dnd-kit` | Accessible, keyboard-friendly sortable lists for sections |
| Local server | Node (built-in `http`, or Fastify) bound to `127.0.0.1`, started by `npm run studio` | Lets the browser UI read and write real folders on your disk. Not reachable from other devices |
| Storage | Plain folders: `project.json` + `images/` per business, written atomically (write temp file, then rename) | Survives browser resets, easy to back up or copy, and readable by Claude Code without any export |
| Schema | Zod | One schema validates the inspector forms, imports and exports |
| Preview patching | `morphdom` | Updates the iframe DOM in place, keeps scroll position, no flicker |
| Colour maths | `culori` (OKLCH) | Perceptual palettes and reliable contrast fixes |
| Colour picker | `react-colorful` + the browser EyeDropper API | Tiny picker. EyeDropper works in Chromium browsers only, so hide it elsewhere |
| Image crop | `react-easy-crop` | Crop to slot aspect ratios, set a focal point |
| Image encode | `sharp` in the local server (WebP 800w + 1600w, keeps a 2400 px master) | Faster and more consistent than browser encoding, and works in every browser |
| Zip | JSZip (or `archiver` in the server) | Zip copies of exports, import of project zips |
| Fonts | `@fontsource/*` packages for the curated list | Font files live in `node_modules`, so nothing is fetched while you work |
| Animation (exported sites) | Motion (MIT) | Small, covers every preset |
| Tests | Vitest, Playwright | Unit tests, end-to-end flows, visual snapshots |

### The edit protocol (how clicking the canvas works)

1. In `edit` mode the engine adds attributes to editable nodes:
   `data-edit="sections.s1.props.headline" data-edit-type="text"` (also `image`, `link`, `list-item`).
   `export` mode strips them.
2. A small script injected into the iframe draws a hover outline, sends `select` on click, enables
   `contenteditable` on double-click for text, and accepts image file drops on `image` slots.
3. Messages go to the parent with `postMessage`, are validated, and become store actions. That makes undo,
   autosave and re-render automatic.
4. Re-render uses `morphdom` with a 50 ms debounce. While typing inline, the DOM is not re-rendered
   (that would move the caret) until blur.
5. Emphasis (the accent-coloured words in headlines) stays as `*text*` in the data, with a "Highlight" button
   on the inline toolbar.

---

## 5. Template package spec

```
packages/templates/kitchen-classic/
  manifest.json       id, name, category, version, sections allowed, default page order, thumbnails
  defaults.json       default content (claim-free, uses {city}/{name})
  theme.json          default tokens + allowed presets
  sections/
    hero.ts           schema (Zod) + variants: split, full-bleed, centered
    trust.ts          schema + render
    services.ts ...
  styles.css          token-driven; no hard-coded colours or fonts
  migrations.ts       1.1 -> 1.2 content upgrades
```

**Field types the inspector understands:** `text`, `richtext-lite` (emphasis + line breaks only), `image`
(with alt, crop and focal point), `color`, `font-role`, `select`, `toggle`, `number`, `link`,
`list<...>` (add, remove, reorder), `asset-ref`.

**Rules for every section**
- Renders correctly with any content length (no fixed heights for text).
- Uses only theme tokens for colour, type and radius.
- Has a Zod schema with sensible defaults and limits (for example headline 90 characters max, with a soft warning).
- Declares which business facts it depends on (`needs: ["claims.licensed"]`), so it hides cleanly when they are missing.

**Versioning:** templates use semantic versions. Projects pin a version. Opening an old project offers
"Update to 1.3 (adds hero variant)" and runs the migrations.

---

## 6. Editor UX spec

```
┌────────────────────────────────────────────────────────────────────────────┐
│ ◀ Library   Slate Kitchen Renovations   [Desktop|Tablet|Mobile]  ↶ ↷  Theme  Checks ⚠2  Export ▾ │
├──────────────┬───────────────────────────────────────────┬─────────────────┤
│ SECTIONS     │                                           │ INSPECTOR       │
│ ⋮⋮ Hero    👁 │          live canvas (iframe)             │ Hero · Split    │
│ ⋮⋮ Trust   👁 │     hover = outline, click = select       │ Headline [....] │
│ ⋮⋮ Services👁 │     double-click text = edit inline       │ Highlight words │
│ ⋮⋮ Gallery 👁 │     drop image on a slot = replace         │ Subtext  [....] │
│ ⋮⋮ Process 👁 │                                           │ Image   [▣] crop│
│ + Add section│                                           │ Variant  ◉ ○ ○  │
└──────────────┴───────────────────────────────────────────┴─────────────────┘
```

The editor follows the same UX laws it sells (see `kitchen-template/docs/UX-LAWS.md`):
- **Jakob's Law:** the three-panel layout matches Figma, Webflow and Framer, so there is nothing new to learn.
- **Hick's Law:** the inspector shows only the selected element's fields, with advanced options collapsed.
- **Fitts's Law:** large drop zones, and the whole image slot accepts drops, not a tiny button.
- **Doherty threshold:** canvas updates in under 100 ms. Show a skeleton for anything slower.
- **Goal-gradient:** the Checks counter goes to zero as the pitch gets ready to send.

**Interaction details that make it feel professional**
- Undo/redo everywhere (Cmd/Ctrl+Z, Shift+Cmd/Ctrl+Z), including image swaps and theme changes.
- Autosave every change. A "Saved" indicator. Never a save button.
- Escape deselects. Tab cycles through editable elements. Arrow keys plus Alt move a section up or down.
- Empty states that teach: "Drop 3 to 6 project photos here. The first becomes the hero."
- Selection is preserved across device toggles.
- Every destructive action (delete section, replace logo) is undoable, so no confirm dialogs.

**Checks panel (guardrails), each item clicks through to the field**
- Missing alt text. Text contrast below 4.5:1. Accent button contrast below 4.5:1 (with an auto-fix offer).
- Placeholder text left in. Licence or insured claims switched on without a licence number.
- Images under 1200 px wide used as the hero. Headline over 90 characters.

---

## 7. Theme studio

### Colours
Order of sources, best first:
1. **From the logo** (default): quantise the logo pixels (k-means on a 64 px downscale, about 60 lines of code,
   no dependency), pick the most saturated dark tone as primary and the most distinct as accent.
2. **From a photo**: same extraction on the hero image, for clients with no usable logo.
3. **Harmonies** from any picked colour in OKLCH: complementary, analogous, split, monochrome.
4. **Curated palettes**: about 30 hand-checked palettes suited to trades (stone, timber, navy, sage and so on).
5. **Optional, off by default: The Color API** (`thecolorapi.com/scheme`, free, no key) as an extra
   "Inspire me" source. It is the only feature that talks to the internet, it sends a single hex colour and
   nothing else, and a setting switches it on. Everything above works offline.
- **EyeDropper:** pick a colour from anywhere on screen (Chromium browsers only, hidden elsewhere).
- **Contrast guard:** every palette passes through the existing `theme.js` checks. Failing accents get a
  "Fix" button that shifts lightness in OKLCH until text passes 4.5:1, keeping the hue.
- Avoid: Colormind (non-commercial only, plain HTTP), scraping Color Hunt or Coolors (no confirmed public API).

### Typography
- **Roles:** H1, H2, H3, Body, Eyebrow/label, Button, Small. Each role has family (display or body), weight,
  size (fluid `clamp()`), line height and letter-spacing.
- **Pairings first:** a picker of about 25 tested pairings (for example Archivo + Inter, Fraunces + Inter,
  Manrope + Source Serif) with a live sample. Changing individual fonts is under "Customise".
- **Catalogue:** about 60 curated Google Fonts installed locally through `@fontsource` packages. A setting to
  add the full catalogue with your own free Google Fonts API key (the only other optional network feature).
- **Loading:** the editor serves fonts from your disk. Exports copy in only the WOFF2 files for the weights
  actually used, with `@font-face` rules, so a showcase opened from a folder looks right with no internet.

### Shape and density
Radius (sharp, soft, round), spacing density (compact, comfortable, airy), button style (solid, outline).

---

## 8. Animation presets (Motion, MIT)

All presets share four rules: **content is visible without JavaScript** (animations start from the final state
when the script fails), **they respect `prefers-reduced-motion`**, **they play once** when an element enters
the viewport, and **they animate only `transform` and `opacity`** so they stay smooth on phones.

| Preset | What it does | Best for |
| --- | --- | --- |
| None | Static | Conservative clients |
| Subtle rise (default) | Sections fade up 16px, 400 ms | Almost everyone |
| Stagger cards | Cards and steps appear one after another, 60 ms apart | Services, process, gallery |
| Headline reveal | Headline words slide up from a mask | Premium feel in the hero |
| Image reveal | Photos unmask with a clip-path wipe | Gallery-heavy templates |
| Soft parallax | Hero image moves slightly slower than the scroll | Large hero photos (desktop only) |
| Count-up | Stats count from 0 when visible | Ratings, years, kitchens built |
| Button magnet | Primary button eases toward the cursor | Desktop only, subtle |

Implementation: one `motion-presets.js` (about 150 lines) using Motion's `inView` and `animate`. The export
includes only the chosen preset's code plus Motion (a few KB), loaded with `defer`. Avoid smooth-scroll
hijacking: it hurts usability and accessibility more than it impresses.

---

## 9. Export spec

**Showcase export (folder `studio-data/exports/<business>-showcase/` plus a `.zip` copy)**
```
index.html  quote.html  css/styles.css  js/site.js  js/motion-presets.js  fonts/*.woff2  images/*.webp  robots.txt
```
- **Self-contained:** no CDN, no Google Fonts requests, no analytics, no external scripts. It opens correctly
  from the folder with no internet, and works unchanged on any static host if you choose to publish it.
- Form in **demo mode**: on submit, shows "This is a design preview. On the live site this goes straight to
  your inbox." Nothing is sent anywhere.
- `noindex, nofollow` and a `Disallow: /` robots file. Optional "Design preview" bar (on by default).
- All editor attributes removed. Images at 800w and 1600w WebP. Target under 1.5 MB total.

**Handoff (no export needed)**
- Each project folder keeps an up-to-date `HANDOFF.md` next to `project.json`: business facts, template id
  and version, what is verified and what is not, and a production checklist (form endpoint, domain, licence
  check, analytics).
- Claude Code runs `apps/cli build --project studio-data/projects/<business> --production`. Claude's work is
  limited to connecting the form, domain and analytics, which keeps the token cost small.

**Backup and import:** "Export project as zip" and "Import project zip" for moving a project between computers.

---

## 10. Showing a showcase to someone (outside the app, your decision)

The Studio has no publish button and never will. When you decide a client should see a showcase, pick the
lightest option that works:

1. **No publishing at all:** screen-record a 60 to 90 second walkthrough of the exported folder open in your
   browser, or share your screen on a call. Nothing goes online.
2. **Temporary publish, then take it down:** upload the exported folder to any static host you like (for
   example a drag-and-drop deploy on Netlify or Cloudflare Pages), send the link, and delete the site after
   they have viewed it.

**Hygiene for temporary publishing** (the app prints this checklist next to every export):
- Use a random-looking site name, never the business name (for example `oak-7k3f`), so it cannot be found by guessing.
- Keep the built-in `noindex` and robots `Disallow` (on by default in showcase exports), so search engines skip it.
- Keep the "Design preview" bar on, so nobody mistakes it for the business's real site.
- Delete the site, not just the files, once it has been viewed. Then open the link to confirm it is gone.
  Copies can linger briefly in caches, so publish only what you are comfortable being seen.
- The project's pipeline card has a field for "Published at" and "Taken down on", so nothing is forgotten online.

---

## 11. Scaling to new niches

- **Shared section library:** hero, trust, services, gallery, process, reviews, faq and cta work for most
  local trades. A new niche is mainly new `defaults.json` copy, icons, funnel questions and sample images.
- **Adding a niche with Claude Code (low token):** "Create category Bathroom renovation from kitchen-classic.
  Change the copy, services, funnel questions and icons." Claude edits JSON and adds at most one or two new
  sections. Template thumbnails are generated by a Playwright script, not by hand.
- **Category picker** in the library: Kitchen renovation now, then for example bathrooms, landscaping, roofing,
  pools, solar.
- **Template authoring kit:** `pnpm template:new <name>`, plus a live "template playground" page that renders
  every section with long, short and missing content to catch layout bugs.

---

## 12. Quality plan

| Area | How |
| --- | --- |
| Unit | Theme maths, contrast fixer, palette extraction, token fill, migrations (Vitest) |
| Schema | Every template's defaults validate against its Zod schemas in CI |
| End to end | Playwright: wizard to export, inline edit plus undo, image drop, section reorder, import round-trip |
| Visual | Snapshot each template at 390, 768 and 1360 px with short, long and missing content |
| Performance | Typing in the inspector under 50 ms per keystroke. Canvas update under 100 ms. Export under 3 s for 6 photos |
| Output | Exported sites: no horizontal scroll at 390 px, Lighthouse accessibility 95+, LCP image preloaded |
| Editor accessibility | Keyboard operable panels, focus rings, labelled controls, the section list operable without a mouse |

---

## 13. Security, privacy and licensing

- Escape all text in the renderer (already done in `render.js`). Sanitise uploaded SVG logos with DOMPurify,
  or rasterise them to PNG.
- The canvas iframe is sandboxed. Messages are origin-checked and schema-validated.
- **Local only:** the server listens on `127.0.0.1` (never `0.0.0.0`), so other devices on your network cannot
  reach it. It only reads and writes inside `studio-data/`, rejecting any path that tries to escape it.
- **No outbound traffic by default:** no telemetry, no analytics, no update checks, no CDN. The only network
  features (The Color API, full Google Fonts catalogue) are opt-in settings, clearly labelled.
- No secrets in exports, and exports contain no tracking.
- Client photos and logos belong to the client: keep showcases local, and if you publish one temporarily,
  keep it noindex and take it down after viewing.
- Licences: Google Fonts (OFL), Motion (MIT), Radix, dnd-kit, Zustand, JSZip, sharp, culori, morphdom, @fontsource (all
  permissive). **GSAP excluded** because of its licence restriction on visual animation tools. Colormind excluded
  (non-commercial terms).

---

## 14. Roadmap

Effort is in focused Claude Code build sessions, a rough guide, not a promise.

| Phase | Scope | Done when | Effort |
| --- | --- | --- | --- |
| **0. Engine** | Move `kitchen-template/src` into `packages/engine` as TypeScript, section-array content model, Zod schemas, `edit` vs `export` render modes, client.json converter. CLI keeps working | Existing Slate project renders identically through the new engine (visual snapshot match) | 1 to 2 |
| **1. MVP editor** | `npm run studio` local server, library of project folders, new project, quick-start wizard, inspector forms for every field, live iframe preview, device toggle, undo/redo, autosave to disk, self-contained showcase export, project zip import/export | You can make the Slate pitch from scratch and export a folder that opens offline in under 10 minutes, with no network requests (checked in a test) | 3 to 4 |
| **2. Canvas + Theme studio** | Click-to-select, inline text editing, image drop, crop and focal point, section drag reorder and visibility, variants for hero/gallery/cta, palette from logo, harmonies, curated palettes, font pairings with type roles, contrast fixer, animation presets, Checks panel | A new pitch takes 3 minutes with the wizard plus a few canvas tweaks, and Checks reaches zero | 3 to 4 |
| **3. Pipeline + safety** | Project status, notes, follow-up dates, "Published at / Taken down on" fields with reminders, temporary-publish checklist next to each export, one-click "Back up all projects" zip | Every lead's state is visible at a glance, and no temporary publish is forgotten | 1 to 2 |
| **4. Second niche** | Category picker, template authoring kit, thumbnails script, second category (for example bathroom renovation) | A new niche costs one session | 1 to 2 |
| **Later** | Desktop app wrapper (Tauri) if double-click launching matters, more section variants, PDF one-pager of the pitch | Only when a real need appears | |

**Recommended first build session:** Phase 0 plus the skeleton of Phase 1 (library, wizard, inspector, preview,
export). That is enough to use it for real pitches immediately and to learn what actually slows you down.

---

## 15. Token-cost strategy

- Building and exporting sites never calls an AI model. It is all deterministic code.
- Claude is used only for: changing templates, adding niches, and turning a handoff into a production site.
- Claude reads JSON (`project.json`, `defaults.json`, section schemas), not generated HTML.
- Templates are split into small section files, so a change touches one file.
- `HANDOFF.md` lists exactly what is left to do, so production builds start without exploration.

---

## 16. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Scope creep toward a Webflow clone | Decision 1 is a hard rule. New layout needs become section variants, not freeform tools |
| Disk failure or lost laptop | Projects are plain folders: back up `studio-data/` with whatever you already use (an external drive, or a private Git repo). A "last backup" reminder in the library |
| A temporary publish is forgotten online | "Published at / Taken down on" fields with a reminder, and the checklist in section 10 |
| Large photos make the editor slow | Downscale on import (keep a 2400 px master), render previews from 800w copies |
| Licence surprises in dependencies | Licence check in CI; the stack list above is permissive-only |
| Template update breaks old projects | Pinned versions, migrations, and visual snapshot tests per version |
| Pitches look the same across a city | Section variants, five or more palettes from logos, font pairings, animation presets |
| WebP encoding unsupported in some browsers | Feature-detect, fall back to high-quality JPEG |

---

## 17. Questions to settle before Phase 1

Settled: the Studio runs locally (`npm run studio` on your computer), stores projects as folders, and never
publishes anything. You publish exports yourself, temporarily, when you choose.

1. **Your computer:** Windows or Mac? It affects the install steps (Node and `sharp` install cleanly on both)
   and whether a double-click launcher is worth adding.
2. **Where `studio-data/` lives:** inside this repo (git-ignored), or a separate folder such as
   `Documents/PitchStudio` so client photos never end up in a Git repository.
3. **Second niche:** choose it early so the section library is designed for two niches from the start.

---

### Sources checked while planning
- GSAP licence coverage: [Webflow announcement](https://webflow.com/blog/gsap-becomes-free), [zumkai summary](https://zumkai.com/en/post/gsap-free-license), [cloudspress summary](https://www.cloudspress.com/gsap-is-free-for-commercial-use-with-one-important-license-exception/). Secondary sources; read the official GreenSock licence before any use.
- Motion vs GSAP (vendor comparison): [motion.dev](https://motion.dev/docs/gsap-vs-motion)
- Colour APIs: [Colormind API terms](http://colormind.io/api-access/), [The Color API listing](https://freeapihub.com/apis/thecolorapi)
- Google Fonts Developer API (needs a key): [developers.google.com](https://developers.google.com/fonts/docs/developer_api)
