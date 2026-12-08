# Decisions

Settled in the planning (grilling) session on 2026-12-02. Change a decision by editing it here and noting why.

Product facts (who the site is for, positioning, projects, contact and licence rules, accessibility) live in [`PRODUCT.md`](PRODUCT.md). The Look section below moves into `DESIGN.md` once the first styled page exists (see Design rules).

## Look
- **Style:** Y2K Sony product ads (references: PS2 aqua water ad, Cyber-shot, Video Walkman, MDR-G61) plus **Frutiger Aero** glass (Vista/7 era). From Frutiger Aero, take the glossy glass with a split highlight, a bright rim, a cyan inner glow on hover, glass bars, clear water, sky and light. Skip green grass, mascots and Windows logos.
- **Brand:** wordmark **PINAKASAKTI**, top-left on every page. Never use Sony's logo as site branding.
- **Palette (2026-12-08, option B, "turquoise lagoon"):** a single aqua-to-turquoise family from the Pantone *Birds of a Feather* sheet, plus white haze and navy text. Pantone 14-4812 TCX Aqua Splash `#86CED1` (water, glass), a lighter aqua tint `#BFE6E7` (glass highlight, shallow water), and Pantone 20-0148 TPM Polished Turquoise `#00799B` (deep water, metric badges). The hex values were sampled from the sheet on screen, so they're close to Pantone but not official conversions. Badges use white text on Polished Turquoise (4.99:1). Navy on Polished Turquoise is only 3.25:1, so use it for large text only. NISMO blue is dropped: option A's Diode Blue badge looked out of place. **Spa silver returns as detail only (2026-12-08):** bright rims on glass, the badge's silver edge and fine rules, with the silver products (DSC-W1, GT-R LM) carrying the rest. Never a silver bar, panel or background. Excluded from the same sheet: Gold Flake, Celtic Glow, Amphibious and Willow. No black backgrounds. No yellow-on-blue badges (they read as Walmart).
- **Glass:** buttons, the nav bar and metric badges only, never text blocks or images. Use dark navy text on glass for contrast. Glass is implemented with CSS only, with a solid fallback when the visitor has asked for reduced transparency. **How it looks (prototype v2, 2026-12-08):** a curved gloss on the top half (never a flat 50% colour split, which reads as an Office button), aqua light pooling from below, and a bright rim. The nav is one glass bar with the links inside it. Badges are Polished Turquoise glass capsules with a silver rim.
- **Print feel:** subtle film grain over each spread, fine-print legal strip at the bottom of each spread, carrying that project's method line (dataset · test size · model · baseline), Sony-disclaimer style (2026-12-08). Model credits go once in the page footer.
- **Motion:** normal scrolling with no scroll-jacking. Spreads fade and rise into view. `prefers-reduced-motion` turns all of it off.
- **Phones:** spreads stack, the hero crops in on the car, badges move above text, and the vertical wordmark turns horizontal.
- **One lit scene, not objects on a page (2026-12-08):** the page continues the hero's sky and water downward (sky edge, then Aqua Splash, then white light), and products stand in that light on their own baked shadows. Rejected as clip-art in the v1 prototype: separate pills on a flat haze page, brushed-metal bars, thick silver rings, CSS reflections under products, light-ray stripes and glass shelves.
- **Type (settled 2026-12-08, from side-by-side specimens on the prototype):** weight, not size alone, carries emphasis.
  - **Headlines:** **Anybody** at 120% width, weight 300, with 600 for an emphasised phrase (the hero's "test where they fail.").
  - **Everything else** (body, repo labels, badges, buttons, fine print): **Sinkin Sans** 300/400/600. Its large x-height reads a size bigger than other faces at the same rem, so its `@font-face` rules use `size-adjust: 85%`.
  - **Wordmark:** Anybody at 150% width, weight 600, tracking .08em.
  - **Taglines** stay all 300, with no bold word (critique F17).
  - Anybody is a display face: never use it for body text, labels or fine print, where its quirky letters turn bumpy.
  - Both faces are self-hosted. Anybody: SIL OFL, from github.com/etcetera-type-co/anybody, variable (`wdth` 50–150, `wght` 100–900). Sinkin Sans: K-Type, Apache 2.0, from Font Squirrel.
  - Sinkin Sans has no tabular figures. That's fine for standalone badge numbers; numbers in columns or numbers that change need a face with tabular figures.
  - Neither face has the → arrow (as in "26 → 4.4"), so draw it as an inline SVG.
  - This moves the type from the earlier Frutiger/Myriad humanist brief toward the Y2K Sony half of the style. Rejected after specimens: Source Sans 3 (the stand-in), Ysabeau Office, Fira Sans, Atkinson Hyperlegible Next, Anybody as the text face, Encode Sans and Roboto Serif for the wordmark.
- **Mockup reference:** prototype v3 in `drafts/prototype-silver/index.html`, committed on branch `prototype/aero-home` (v2 kept as `v2-single-spread.html`, v1 as `v1.html`). It shows direction only and isn't code to build on.

## Pages
| Route | Content | Visual reference |
|---|---|---|
| `/` | Hero, then four project spreads stacked (alternating left/right, no carousel) | PS2 aqua water (hero), Cyber-shot (projects) |
| `/projects/[name]` | One case study per project | Cyber-shot |
| `/experience` | Specification sheet: skills, experience, education, achievements (content from the CV) | Sony spec sheet, with the GT-R LM as the product |
| `/about` | About and contact on one page, plus a portrait | Video Walkman haze, vertical wordmark |

Nav: WORK · EXPERIENCE · ABOUT.

**Every project spread pairs its success metric with a stated limit (2026-12-08):** a success badge plus a quieter "Where it fails: …" line (renamed from "breaks on" on 2026-12-08, echoing the hero's "test where they fail"), real numbers only, so the home page keeps the "test where they fail" promise (critique F3).

## Projects
The project list and the real-numbers rule are in `PRODUCT.md`. Each project's figure appears on the **Sony Cyber-shot DSC-W1's rear LCD**. Settled 2026-12-08 in a grilling session:

| # | Project | Badge (success) | "Where it fails" line (limit) | LCD figure |
|---|---|---|---|---|
| 1 | brain-tumor-detection-ml | **88.8% Dice**, labelled "tumour-outline overlap" | 13 of 352 scans score under 50%; on the worst, it outlines a ventricle and misses a small tumour. | Median example (93.1% Dice), cropped to the MRI with the predicted outline |
| 2 | mulegraph | **26 → 4.4 alerts**, labelled "per real case, with half of cases caught" | After a dark-market shutdown, every model stopped finding cases (F1 near zero), and none of the four drift alarms fired. | The laundering subgraph (one account fanning out to 29) |
| 3 | financial-ml-regime-analysis | **−5 bps/day**, labelled "about −0.05% a day vs holding, after costs" | Both models trail their benchmark, and the returns model's worst drawdown was −50%. | The excess-return confidence-interval plot |
| 4 | double-take | **9 of 12**, labelled "false premises caught" | It missed 3 of 12. Twice, rewriting a "why" question dropped the year; once, both answers were wrong the same way. | `norman-warning.png`, cropped to the "five" vs "seven" claims |

- **Badge rule:** the number plus a short unit inside the capsule (DICE, ALERTS, BPS/DAY; a count like "9 of 12" needs none), and its meaning in the label beside it.
- **Order** puts the instantly readable MRI first and ends on the one project a visitor can try.
- **financial:** the honest negative result is the headline. Never show "Sharpe 9.59 → 0.08": the 9.59 was a count of correct predictions, not a Sharpe ratio.
- **double-take** gets a second button, "Try the saved runs" → `https://double-take-tawny.vercel.app/check?run=1`, next to "Read the case study".
- **Clairity** is off the site for now. It returns once it has one real measurement (for example the 150 ms edit time) and a screenshot of the visual editor.
- **LCD rule:** figures in true colours (never recoloured), cropped tight to the region that matters, fitted to the screen's angle with slight glare, plus a Cyber-shot playback counter (`▶ 1/4` … `▶ 4/4`) in the corner of the screen. The counter numbers the projects, so no section numbers are needed.
- **LCD figures are baked into the render (2026-12-08):** each DSC-W1 studio shot names its screen image (`lcd`), built by `studio/scripts/lcd.mjs`, so the screen's angle and glare come from the scene rather than a CSS overlay. Right-hand spreads use their own mirrored shot (`dsc-w1-2-…`, `dsc-w1-4-…`), never a flipped image.
- **Spread layout (prototype v3, 2026-12-08), "model label":** one copy column, in this order: the tagline as the headline (light weight), the repo name as a small tracked-caps label under it (like "DSC-W1" under "Cyber-shot"), one plain sentence on what the project is, the success badge with its label beside it, a silver hairline, the "Where it fails" line, then the buttons. Screen readers hear the project name inside each "Read the case study" link. "Read the case study" is the only filled glass button. Chosen over B (badge and limit side by side, repo name under the camera) and C (limit as an asterisk footnote under the camera, which read as hiding the failure). On phones the camera crops in on the LCD so the screen fills most of the column.
- **Taglines (2026-12-08):** "See what the scan sees.", "Fewer alerts. Real cases.", "It didn't beat holding.", "Catch the false premise." The negative financial result keeps the same badge style as the wins.
- **What-it-is lines** (drafted from the repo READMEs; check before building): "A U-Net that outlines brain tumours on 2D MRI slices." / "Money-laundering detection trained on past transactions and tested on future ones, the way a bank has to run it." / "An XGBoost model that decides each day whether to hold one Indonesian stock or stay in cash." / "A study assistant that re-asks leading questions neutrally and warns students when the AI's answers disagree."
- **Home page ends on contact:** a "Get in touch." band, then the line "Final-year CS, University of Birmingham × UGM. Looking for software engineering, quant and ML roles from summer 2027.", then Email, LinkedIn and GitHub as glass buttons, before the footer (critique F4). The line stays out of the hero, which would get too crowded.
- **Camera per spread:** the same DSC-W1, with its angle mirrored to match the side of the page each spread is on (saved as studio shots). The lagoon deepens down the page (sky edge, then Aqua Splash, then white light), so scrolling feels like moving down through the scene.

## Images and 3D
Authors, licences and sources for the models live only in [`studio/CREDITS.md`](studio/CREDITS.md).

| Asset | Use |
|---|---|
| Jaguar XJ220 | Hero; the only candidate for a live 3D hero later. A signature, not an argument: the headline carries the ML message, and no caption invents a link between the car and ML. No failure number in the hero. |
| NISMO GT-R LM | Still image on `/experience` only (its licence limits use, see credits) |
| Sony DSC-W1 | Project portal (rear LCD) |
| Portrait (you supply it) | `/about` |

- Stills come from a **three.js "photo studio"** built by an agent from a ticket you write (research: `research/threejs-photo-studio.md`).
  - **Stack:** React Three Fiber 9 + drei 10, rasterised (no path tracer, no model-viewer). It lives in its own **`studio/`** folder (Vite + React + R3F, local only, never deployed), so `site/` stays free for your Next.js setup lesson.
  - **Hero:** one **full-scene render** (sky HDRI as background, reflective water plane, car standing in it) in two crops, wide and tall. No layer compositing.
  - **GT-R LM and DSC-W1:** transparent PNGs with the contact shadow baked in.
  - **Lighting:** the picker offers Blue Lagoon, Lakeside and Illovo Beach (sky over water) plus Studio Small 08 and 09. All CC0 from Poly Haven. You choose by eye.
  - **Controls:** a leva panel (plain inputs if leva is unmaintained), with saved shots as JSON in the repo so renders are reproducible.
  - **Ticket:** one ticket. The acceptance criteria are 2560px export, native alpha, horizon match, and a reflection that shows the underside. Failures get reported, not faked.
  - **Models:** you download them from Sketchfab into `studio/models/` (gitignored). Only compressed versions for the live hero get committed later. Credits go in `studio/CREDITS.md`.
- Phase 1 ships stills. Phase 2 upgrades the hero to a live XJ220 in React Three Fiber, reusing the studio's scene code.
- Each model is credited once on every page where it appears, in the page footer (2026-12-08; it was once per spread, which repeated the DSC-W1 credit four times).

## Stack
Next.js (App Router, Turbopack), React, TypeScript (from the Next.js stage onwards), CSS Modules, lucide icons, npm, Vercel (`pinakasakti.vercel.app` first; buy a domain later). Radix UI only when a lesson needs a dialog or menu. **Zustand deferred** until two distant components truly share state. No Tailwind.

## Repo and workflow
- One public repo. Course files live at the root, the hand-built static pages in `handbuilt/`, and the Next.js app in `site/`.
- Tickets are GitHub Issues. Agents open PRs, and you review them with the checklist from the matching lesson.
- Default branch `main`.

## Design rules (Impeccable)
Settled 2026-12-08 in a grilling session.
- **Scope:** Impeccable's detector hook covers both the portfolio (`handbuilt/`, `site/`) and the course pages. `PRODUCT.md` describes only the portfolio.
- **Hook:** it runs after every *agent* edit to a UI file (through the Impeccable plugin), never on code you type yourself. For your own pages, a lesson step has you run `impeccable detect <file>` and fix what it reports. Each lesson also adds the relevant Impeccable rules (contrast in the colour lesson, type scale in the typography lesson) to its PR-review checklist.
- **The brief wins.** When this file's Look conflicts with a detector rule, Look wins. Each exception gets a written reason in `.impeccable/config.json`, scoped to files, never a project-wide rule switch-off. Current exception: `dark-glow` (the cyan hover glow) is waived only in files named `glass*.css`, **so all glass styles live in a `glass*.css` file** (for example `glass.module.css`).
- **DESIGN.md** is written with `/impeccable document` after your first styled portfolio page (expected after the CSS typography lesson), so it records what you built rather than what Claude invented.
- **Surface modes:** `/`, `/projects/[name]` and `/about` are *Experience* (the work leads, and `/about` carries the contact action). `/experience` and the course pages are *Read*.
- **Committed:** `PRODUCT.md`, `.impeccable/config.json`, later `DESIGN.md`. `.impeccable/config.local.json` stays on your machine.

## Open
- **Hero water colour:** the studio already has a `waterColor` control (hero shots are at `#45b5bf`). Set it toward Aqua Splash `#86CED1` in the leva panel and judge the render by eye against the swatch, because the Fresnel reflection of the sky shifts the colour. No new ticket needed.
- **Hero realism:** the cut-out XJ220 photo looked pasted in (see the handoff for why). It gets resolved by rendering the model in the photo studio with the scene's own sky lighting.
