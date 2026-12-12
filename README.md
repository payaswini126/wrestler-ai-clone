# MatMind: a Wrestler AI–style wrestling training app (educational clone)

> **Educational clone.** MatMind is a learning project inspired by **[Wrestler AI](https://apps.apple.com/us/app/wrestler-ai/id6801542604)**, which I found on **[TrustMRR](https://trustmrr.com/)** ([listing](https://trustmrr.com/startup/wrestler-ai)). It is not affiliated with or endorsed by Wrestler AI. The name, logo, copy, drill content, illustrations and code are all my own; no assets, logos or trademarks from the original were used.

![MatMind landing page](docs/screenshots/landing.png)

## Live demo

**https://wrestler-ai-clone.vercel.app** (live once the repo is imported on Vercel)

## The problem

Wrestlers who train on their own (between practices, in the off-season, or without a coach watching) can't easily see what is wrong with their technique. A stance that feels low is often too tall on video, and a shot that feels explosive often dives with the head down. The original Wrestler AI is an iPhone app that answers this with camera-guided coaching, video analysis, drills and strength workouts.

## Why it matters

Small position errors (straight legs in stance, bending at the waist on a level change, a head that drops on the shot) decide matches, and they are cheap to fix once you can see them. A tool that turns a phone clip into **one clear thing to fix plus the drill that fixes it** gives solo athletes the feedback loop a coach normally provides.

## What MatMind does (working end to end)

| Feature | What you can do |
| --- | --- |
| **Form check** | Load your own side-view clip (it stays in your browser) or use the illustrated sample frame. Scrub or step frame by frame, drag five joints (head, shoulder, hip, knee, ankle) onto the athlete, and get a live score for **neutral stance, level change, penetration step or sprawl**. Each angle (knee bend, hip hinge, back angle, head-over-knee, hip height) is scored against an ideal range, with a "fix this first" cue, a dashed coach-pose ghost scaled to your body, and the drills that fix it. Add timestamped markers and notes, then save the review to your history. |
| **Technique library** | 18 original technique write-ups across folkstyle, freestyle and Greco-Roman, filterable by style, position (neutral, top, bottom, par terre), type and search. Each has steps, three coach cues, common mistakes, a drill timer with rep counter and a one-tap "log this drill". |
| **Weekly plan** | Five dials (style, level, days a week, season phase, focus) generate a 7-day plan of warm-ups, drills, live goes and strength & conditioning blocks. Open a day in a morphing dialog for the full session, an interval **round timer**, and a log form with minutes, RPE and a note. |
| **Progress board** | Day streak, mat minutes for the last 14 days (pill bar chart), average effort, best form score, a form-score trend line, a time split donut and a recent sessions list with delete. |

A demo athlete with a week of history (sessions and two stance reviews) is seeded for every new browser, so everything works without sign-up.

## Approach

- **Scoring model** (`server/src/geometry.ts`): keypoints arrive normalised to the frame and are corrected for the video's aspect ratio. The server measures interior angles at the knee and hip, the torso angle from vertical, head position relative to the knee (in leg lengths) and hip height (in leg lengths). Each rule gives full points inside its ideal range, fades to half points at the edge of an "ok" range and then to zero; rules are weighted per position and combined into a 0–100 score and a grade.
- **Privacy by design**: the clip is played with an object URL in the browser; only five coordinate pairs go to the API.
- **Per-browser workspaces**: each browser gets an `x-workspace` id; reviews, plans and sessions are stored per athlete in SQLite.
- **Plan generator** (`server/src/core.ts`): picks training days from the requested frequency, rotates themed days by focus, pulls techniques that match the style and level, sizes live goes by season phase and rotates S&C blocks.

## Tech stack

- **Client:** React 18, TypeScript, Vite, React Router, Motion (framer-motion), Lenis smooth scroll, Canvas 2D hero, SVG overlays and charts, View Transitions API
- **Server:** Node 24, Express, Zod validation, SQLite via the built-in `node:sqlite` (in `/tmp`, seeded on first use)
- **Tests:** Vitest + Supertest (geometry, scoring, validation, seeding, plans, sessions)
- **Hosting:** Vercel classic layout: `client/` + `server/` npm workspaces, `api/index.ts` re-exports the Express app as one serverless function, static client from `client/dist`

## Design

"Bold agency site + monospace HUD" on a candy palette: a dark mat-coloured hero, tangerine and mat-blue circles, lime joint markers, bubblegum singlet, chunky ink outlines with hard shadows, pill toggles, tilted stickers and colour-blocked bento tiles.

- **Interactive hero:** a canvas wrestler drawn with a pose-tracking skeleton. The head and hands lean toward your cursor, any joint can be dragged (it springs back), scrolling morphs the pose from stance to level change to penetration step, and chalk dust kicks up when the feet move. Mono HUD labels show live knee/hip angles, coordinates and directions, with a "Scroll to continue" cue.
- **Motion:** per-word blur-in headline, fade/rise/blur reveals, clip-path wipes on the sticky "How it works" steps, tilt cards, magnetic CTA, marquee strip, frosted nav that shrinks on scroll, View Transitions on tab/filter changes, a morphing day dialog (`layoutId`), count-ups, drawing charts. Lenis is synced with the scroll-driven hero.
- **Accessibility:** one h1 per page, skip link, keyboard-movable joint markers (arrow keys, Shift for bigger steps), labelled controls, AA contrast, and `prefers-reduced-motion` turns off smooth scroll and big motion.

## SEO

Unique title and description, canonical URL, Open Graph + Twitter card with a 1200×630 `og-image.png`, favicon set, JSON-LD (`WebSite` + `SoftwareApplication`, author Payaswini N), real `robots.txt` and `sitemap.xml` served as `text/plain` / `application/xml` (excluded from the SPA rewrite), and crawlable hero copy in the initial HTML.

## Run it locally

```bash
npm install
npm run dev        # API on :4732, web on :4792 (Vite proxies /api)
npm test           # 8 API + geometry tests
npm run build      # builds the client into client/dist
```

Environment variables are optional (see `.env.example`): `PORT` and `SQLITE_FILE` (default `/tmp/matmind.db`).

### Deploy on Vercel

Import the repo with **Framework Preset: Other**, Root Directory `./`, no overrides and **no environment variables**. `vercel.json` sets the install/build commands, output directory and rewrites. Verified locally with `npx vercel build` (status ok, `api/index.func` + static client).

## Results

- Full flow verified in headless Chrome: dragging joints on the sample stance moves the score from 50 to 72, reviews save with markers and notes, plans rebuild for Greco-Roman, the round timer counts down, sessions log and show on the progress board, with no console errors at 1280 px and 390 px.
- Lighthouse (local production build): **SEO 100, Accessibility 100** on the landing, form check, plan and progress pages.

## Screenshots

| Form check | Weekly plan session |
| --- | --- |
| ![Form check with joint markers, coach ghost and score](docs/screenshots/form-check.png) | ![Plan day dialog with round timer](docs/screenshots/plan-session.png) |
| **Drills** | **Progress** |
| ![Technique library](docs/screenshots/drills.png) | ![Progress board](docs/screenshots/progress.png) |

Weekly plan view: ![Weekly plan](docs/screenshots/plan.png)

Mobile: <img src="docs/screenshots/mobile-check.png" alt="Form check on a phone" width="260" />

## Sources

- Original product: [Wrestler AI on the App Store](https://apps.apple.com/us/app/wrestler-ai/id6801542604), listed on [TrustMRR](https://trustmrr.com/startup/wrestler-ai) (found via [trustmrr.com](https://trustmrr.com/)).
- Technique descriptions and scoring ranges are my own general coaching notes for an educational demo. They are not medical or professional coaching advice.

## Credits

- **Shimmer Button** and **Border Beam** ideas from [Magic UI](https://magicui.design) by Dillion Verma, published on [21st.dev](https://21st.dev/magicui/shimmer-button/default) ([border beam](https://21st.dev/magicui/border-beam/default)), MIT License. Re-implemented in plain CSS and restyled to the MatMind palette.
- Text effect, tilt and in-view reveal patterns adapted from [Motion Primitives](https://motion-primitives.com/) ideas (MIT), with my own code.
- Smooth scroll by [Lenis](https://lenis.dev/) (MIT). Fonts: Bricolage Grotesque, Instrument Serif and JetBrains Mono (Google Fonts, OFL).
- Built by [Payaswini N](https://payaswini-portfolio-seven.vercel.app/). MIT licensed.
