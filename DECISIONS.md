# Decisions

Settled in the planning (grilling) session on 2026-12-02. Change a decision by editing it here and noting why.

## Look
- **Style:** Y2K Sony product ads (references: PS2 aqua water ad, Cyber-shot, Video Walkman, MDR-G61) plus **Frutiger Aero** glass (Vista/7 era). From Frutiger Aero, take the glossy glass with a split highlight, a bright rim, a cyan inner glow on hover, glass bars, clear water, sky and light. Skip green grass, mascots and Windows logos.
- **Brand:** wordmark **PINAKASAKTI**, top-left on every page. Never use Sony's logo as site branding.
- **Palette:** taken from the references: aqua/clear blue, Spa silver, NISMO blue, white haze. No black backgrounds. No yellow-on-blue badges (they read as Walmart).
- **Glass:** buttons, the nav bar and metric badges only, never text blocks or images. Use dark navy text on glass for contrast. Glass is implemented with CSS only, with a solid fallback when the visitor has asked for reduced transparency.
- **Print feel:** subtle film grain over each spread, fine-print legal strip at the bottom of each spread (it also carries the model credits).
- **Motion:** normal scrolling with no scroll-jacking. Spreads fade and rise into view. `prefers-reduced-motion` turns all of it off.
- **Phones:** spreads stack, the hero crops in on the car, badges move above text, and the vertical wordmark turns horizontal.
- **Mockup reference:** v3 (the throwaway HTML in the planning session's scratchpad). It shows direction only and isn't code to build on.

## Pages
| Route | Content | Visual reference |
|---|---|---|
| `/` | Hero, then four project spreads stacked (alternating left/right, no carousel) | PS2 aqua water (hero), Cyber-shot (projects) |
| `/projects/[name]` | One case study per project | Cyber-shot |
| `/experience` | Specification sheet: skills, experience, education, achievements (content from the CV) | Sony spec sheet, with the GT-R LM as the product |
| `/about` | About and contact on one page, plus a portrait | Video Walkman haze, vertical wordmark |

Nav: WORK · EXPERIENCE · ABOUT.

## Projects
mulegraph, brain-tumor-detection-ml, financial-ml-regime-analysis and Clairity. **double-take** is written but hidden until the university course allows merging it. Each project's figure appears on the **Sony Cyber-shot DSC-W1's rear LCD**. Metric badges use real numbers only (88.8% Dice, 26 → 4.4 alerts per case, …).

## Images and 3D
| Asset | Source | Licence | Use |
|---|---|---|---|
| Jaguar XJ220 | Sketchfab, Comrade1280 | CC BY 4.0 | Hero; the only candidate for a live 3D hero later |
| NISMO GT-R LM | Sketchfab, Ddiaz Design | CC BY-NC-SA 4.0 (derived from a Real Racing 3 model; origin flagged and accepted) | Still image on `/experience` only |
| Sony DSC-W1 | Sketchfab, ezequielg | CC BY | Project portal (rear LCD) |
| Portrait | You supply | yours | `/about` |

- Stills come from a **three.js "photo studio"** built by an agent from a ticket you write (research: `research/threejs-photo-studio.md`).
  - **Stack:** React Three Fiber 9 + drei 10, rasterised (no path tracer, no model-viewer). It lives in its own **`studio/`** folder (Vite + React + R3F, local only, never deployed), so `site/` stays free for your Next.js setup lesson.
  - **Hero:** one **full-scene render** (sky HDRI as background, reflective water plane, car standing in it) in two crops, wide and tall. No layer compositing.
  - **GT-R LM and DSC-W1:** transparent PNGs with the contact shadow baked in.
  - **Lighting:** the picker offers Blue Lagoon, Lakeside and Illovo Beach (sky over water) plus Studio Small 08 and 09. All CC0 from Poly Haven. You choose by eye.
  - **Controls:** a leva panel (plain inputs if leva is unmaintained), with saved shots as JSON in the repo so renders are reproducible.
  - **Ticket:** one ticket. The acceptance criteria are 2560px export, native alpha, horizon match, and a reflection that shows the underside. Failures get reported, not faked.
  - **Models:** you download them from Sketchfab into `studio/models/` (gitignored). Only compressed versions for the live hero get committed later. Credits go in `CREDITS.md`.
- Phase 1 ships stills. Phase 2 upgrades the hero to a live XJ220 in React Three Fiber, reusing the studio's scene code.
- Every credit goes in the fine-print strip of the spread where the model appears.

## Stack
Next.js (App Router, Turbopack), React, TypeScript (from the Next.js stage onwards), CSS Modules, lucide icons, npm, Vercel (`pinakasakti.vercel.app` first; buy a domain later). Radix UI only when a lesson needs a dialog or menu. **Zustand deferred** until two distant components truly share state. No Tailwind.

## Repo and workflow
- One public repo. Course files live at the root, the hand-built static pages in `handbuilt/`, and the Next.js app in `site/`.
- Tickets are GitHub Issues. Agents open PRs, and you review them with the checklist from the matching lesson.
- Default branch `main`.

## Contact
Email (the one on the CV), LinkedIn and GitHub. **No CV PDF on the site, and never publish the phone number.**

## Open
- **Typography:** you aren't happy with the fonts. The candidates are the wordmark (currently Roboto Serif, wide, 800) and the bold sans tagline ("See what the scan sees.", Inter 800). Resolve this with side-by-side font specimens in the CSS typography lesson.
- **Hero realism:** the cut-out XJ220 photo looked pasted in (see the handoff for why). It gets resolved by rendering the model in the photo studio with the scene's own sky lighting.
