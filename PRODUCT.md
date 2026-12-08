# Product

<!-- impeccable:product-schema 1 -->

The portfolio site at `pinakasakti.vercel.app`. The course pages (`lessons/`, `reference/`) are a separate reading surface and are not described here. Visual decisions live in `DECISIONS.md` (Look) until `DESIGN.md` is written.

## Platform

web

## Users

- **Primary: graduate recruiters and hiring managers** filling software engineering, quant and ML graduate roles for summer 2027 (the owner graduates in June 2027). They arrive from LinkedIn or a CV link, often on a phone, and decide in about 90 seconds whether to keep reading.
- **Secondary: technical interviewers.** They read a project case study closely before or during an interview.

## Product Purpose

Gets the owner, a final-year CS student on the University of Birmingham and Universitas Gadjah Mada double degree, shortlisted for software engineering, quant and ML roles. Success means a recruiter remembers one clear idea after a quick skim, and an interviewer finds enough depth in a case study to ask real questions about it.

## Positioning

An engineer who evaluates honestly. Every claim comes with a real number, and every project shows where the model breaks, not only where it works. ("I build machine learning projects and test where they fail.")

## Operating Context

- The home page is built for the 90-second skim. `/projects/[name]` case studies are built for the close read.
- Interview use: the owner walks through how any page works, so the code has to be explainable as well as the content.

## Capabilities and Constraints

- Static site, no backend, database or auth. Stack: see `DECISIONS.md`.
- Routes: `/` (hero + four project spreads), `/projects/[name]`, `/experience` (spec sheet), `/about` (about + contact).
- Projects, in home-page order: brain-tumor-detection-ml, mulegraph, financial-ml-regime-analysis, double-take (the university allowed the merge, so it's public; live demo at `double-take-tawny.vercel.app`). Clairity stays off the site until it has a real measurement and a screenshot.
- Contact: email, LinkedIn, GitHub. **No CV PDF. Never publish the phone number.**
- 3D model licences: the NISMO GT-R LM may only appear on `/experience`. Each model is credited once in the footer of every page where it is shown. Sources and licences: `studio/CREDITS.md`.

## Brand Commitments

- Wordmark **PINAKASAKTI**, top-left on every page. Never use Sony's logo as site branding.
- Voice: headlines in short Y2K-ad style ("See what the scan sees."). Body text is plain first person and states facts. No buzzwords like "passionate", "leveraging" or "cutting-edge".
- Look references (Y2K Sony ads, Frutiger Aero glass, the Pantone palette) are binding and recorded in `DECISIONS.md` › Look.

## Evidence on Hand

- Real metrics and documented failure modes for every project, with sources in each repo (badges and "breaks on" lines are listed in `DECISIONS.md` › Projects). Badges use only real numbers.
- Content source for `/experience`: the owner's CV.
- Not available and never to be invented: testimonials, employer logos, metrics that are not real. The portrait is pending (the owner supplies it).

## Product Principles

1. Every claim carries a real number or is cut.
2. Show failure modes next to successes.
3. Skim first, depth on demand: the home page earns the click, and case studies reward it.
4. The owner can explain every line in an interview, so nothing goes in that they can't explain.

## Accessibility & Inclusion

WCAG 2.2 AA. Honour `prefers-reduced-motion` (all motion off) and `prefers-reduced-transparency` (solid fallback for glass). Works on phones.
