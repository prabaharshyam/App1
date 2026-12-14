# CV Tweak: handover

Read this first when you pick up the work in a new chat or from another Claude account.
It says where the product stands, how to ship, and what the founder has decided.

**Rule: update this file in every PR.** Before you open a PR, add a line to
"Shipped" and refresh "In progress", "Next up" and "Open items" if they changed.

_Last updated: 2026-12-14 (PR #35: new "cvtweak" wordmark)_

---

## 1. The product in one minute

- **CV Tweak** (https://cvtweak.in): a free resume builder, ATS score checker and AI
  resume rewriter for job seekers in India. Users are freshers and people 1-5 years
  into their careers.
- **Company:** CV Tweak is a brand of **Zereh Ventures**. That must appear on the
  contact page and in the footer.
- **Money:** free to build and download. Paid one-time UPI packs: ₹99 for 3 AI
  rewrites and ₹249 for 10. **Payments are not live yet:** buy buttons say
  "Payments opening soon" until the pay-link env vars are set.
- **No accounts yet.** Resumes, versions and the job tracker live in the
  browser's local storage.
- Product context and principles are in `PRODUCT.md`. SEO keyword plan is in
  `docs/SEO_KEYWORDS.md`. The blog brief is in `content/BLOG_BRIEF.md`.

## 2. Who you work with

- The founder is **not a coder**. Explain in plain language what each choice
  means for the product, cost and timeline. Lead with one recommendation.
- Claude acts as co-founder and CTO (see `CLAUDE.md`).
- **The gate for every significant change:**
  1. Commit and push to a branch.
  2. Show a preview: screenshots plus a Vercel preview link.
  3. Ask "Open PR and merge it?"
  4. Merge only after an explicit yes.
- **Always ask first** about anything touching payments or pricing, any spend
  beyond normal AI usage, or deleting user data.
- **Out of scope** (founder's call): Razorpay work, cloud-account setup, cover
  letters, Hindi and other languages.
- **Founder preferences learned the hard way:**
  - **Change only what is asked.** In December 2026 a full site redesign (green
    "tailor" theme, new fonts, new layouts) was built and **rejected**: the founder
    wanted only a new logo and brand colour. Do not propose site-wide visual
    revamps unasked. The rejected branch `claude/rebrand-1796979918` (App1) is
    kept for reference only. Do not merge it.
  - Never invent testimonials, user counts, success rates or company logos.
    Use fictional, clearly sample data in demos.

## 3. Where things live

| What | Where |
|---|---|
| Product code | GitHub `prabaharshyam/App1` (this repo), branch `main` = live site |
| Working repo for Claude sessions | GitHub `prabaharshyam/Donna`: skills in `.claude/skills/`, preview images in `cvtweak-deliverables/` |
| Hosting | Vercel project `cv-tweak` (`prj_6eLVoDNOp8EqbDA3XXg54vKb0wNf`), team `team_SKgzGTT3G4r69p9QhZlVlfmE`, region `bom1` (Mumbai) |
| Domain | `cvtweak.in`, pointed at Vercel |
| AI | Anthropic Claude via `lib/claude.ts` (key: `ANTHROPIC_API_KEY`) |
| Analytics | PostHog via `lib/track.ts` |
| Chrome extension | `extension/`: CV Tweak Autofill. Not yet published; steps in `extension/README.md` |

### Code map

- `app/`: Next.js 15 App Router pages. `app/api/*` holds the AI endpoints:
  `ats-score`, `rewrite`, `coach`, `recruiter-read`, `import`, `profile`,
  `interview-prep`, `jobs`, `headshot`.
- `components/`: UI. `Builder.tsx` is the resume editor; `Icons.tsx` holds the logo.
- `lib/`:
  - `templates.ts`: 82 resume templates. Their colours are users' choices, so
    don't recolour them for branding.
  - `examples*.ts`: 30 role examples.
  - `boards.ts` / `jobs.ts`: job boards, 61 companies.
  - `og.tsx`: share images.
- `app/globals.css`: site styles and the **brand tokens** (top of the file).
  `app/builder.css` is the editor. `app/resume.css` is resume documents and must
  stay ATS-safe.
- `content/blog/`: blog posts in Markdown. Frontmatter can set `seoTitle` (shorter `<title>`) and `updated` (drives dateModified and the sitemap).
- `lib/seo.ts`: SEO source of truth: per-page titles, descriptions and keywords (`PAGES`), `pageMeta()` and the JSON-LD helpers. `lib/llms.ts` builds `/llms.txt` and `/llms-full.txt`.

### Brand (current)

- Colour: aubergine `--accent: #2b1a3f` (hover `#1c1029`), with a gold highlight
  `--accent-bright: #d4ae5e`. Dark sections use `--night: #1d1229`.
  These are all in `app/globals.css` `:root`.
- Semantic green (`--good`) stays for "positive" signals: ATS score bars and added keywords.
- Logo: a resume page with three faders (sliders) rising left to right, the top one
  running up into a gold shortlist ribbon. It means "tweak your resume until it's
  shortlisted". It is an original drawing.
  - Header/footer mark: `components/Icons.tsx` (`Logo`). It uses an SVG mask, so the
    faders are real cut-outs and it works on any light background.
  - Icons use the **bare mark, no background square** (founder's call): original
    aubergine page on light backgrounds; on dark backgrounds the colours invert
    (ivory page, dark faders). `app/icon.svg` (favicon) switches automatically with
    the browser's dark mode. Same bare mark in `public/logo.png`, `public/icon-192.png`,
    `extension/icons/*.png` (transparent) and `lib/og.tsx` (share images).
    Only `app/apple-icon.png` and `public/icon-maskable-512.png` keep a plain white
    backing, because iPhones and Android fill a transparent icon with black.
- Wordmark: lowercase **"cvtweak"**, "cv" in Satoshi Bold soft aubergine (`#7A6A8F`),
  "tweak" in Satoshi Black ink, hand-kerned (founder chose this "sharp tech startup"
  direction in Dec 2026 after rejecting serif and "slider knob" ideas). It is outlined
  vector paths, not a font: `Wordmark` in `components/Icons.tsx`, also embedded in
  `lib/og.tsx`. Lockup rule (`.brand` in `app/globals.css`): icon and wordmark share one
  height (baseline to top of the "k", `--logo-h`, 26px in the header), gap = 0.32 x height.
  Satoshi is a free Fontshare (Indian Type Foundry) font; its license allows logos and
  trademark registration. The brand still reads "CV Tweak" in normal text.
- Site fonts are unchanged: General Sans for text, Cabinet Grotesk for headings.
- Rejected brand attempts (do not revive):
  - the full-site "tailor" redesign;
  - emerald green with a serif "cv" monogram;
  - the onyx "CT" monogram and the oxblood "focus" frame were shown and not chosen.

### Environment variables (names only; values are in Vercel)

| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | All AI features |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs and sitemap |
| `NEXT_PUBLIC_PAY_LINK_99`, `NEXT_PUBLIC_PAY_LINK_249` | Payment links; unset means "Payments opening soon" |
| `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST` | Analytics |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Contact page (also added to the Organization schema when set) |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Google Search Console HTML-tag verification (the tag's `content` value). Optional |
| `NEXT_PUBLIC_BING_VERIFICATION` | Bing Webmaster Tools `msvalidate.01` value. Optional |
| `FAL_KEY`, `GEMINI_API_KEY`, `HEADSHOT_LAB_PASSWORD` | Private headshot lab (`/headshot-lab`) |

Never paste secrets into chat or commit them.

## 4. How to ship (for Claude)

1. Start from the latest `main`. Use
   `git fetch origin main:refs/remotes/origin/main` (a bare `git fetch origin main`
   may not move `origin/main`), then branch `claude/<topic>-<timestamp>`.
2. Build locally with `npx next build`. Check visually with Playwright at 1440px
   and 390px; use `reducedMotion: 'reduce'` so animations don't catch mid-way.
3. Push, then create a Vercel **preview** deployment from the branch (Vercel MCP
   `create_deployment` with `gitSource` and no `target`).
4. Verify the preview with Vercel's `web_fetch_vercel_url`. The live domain shows a
   Vercel security checkpoint to scripts, so plain curl gets 403.
5. Show the founder screenshots and the preview link. Ask "Open PR and merge it?"
6. After a yes:
   - Open the PR with `gh api repos/prabaharshyam/App1/pulls ...`.
   - Squash-merge with `gh api -X PUT .../pulls/N/merge -f merge_method=squash`.
   - Deploy production from `main` with `target: "production"` and the merge sha.
   - Verify live.
7. Update this file in the same PR.

## Marketing: brand film "Your CV deserves to be seen." (PR #30)

- Source in `marketing/brand-film-seen/` (code + `PRODUCTION_BIBLE.md`; rendered videos are not in git, rebuild steps in its README).
- 60 s hero + 30 s / 15 s cuts × 4 hooks (16:9 and 9:16) + a 25 s Instagram Reel, native 4K, built from real product UI captures with sample data. Narrator: clean neutral voice (founder approved over the first, accented one).
- Open item: the guide voiceover is synthetic. Record a human Indian-English VO (script in the bible, section 5) before paid media.
- Next up: run the four 15 s hooks on Reels/Shorts with equal budget and UTM links (test plan in the bible, section 4), then scale the winner.

## 5. Shipped (newest first)

| PR | What |
|---|---|
| #35 | New wordmark: lowercase "cvtweak" (Satoshi Bold "cv" in soft aubergine + Satoshi Black "tweak"), hand-kerned and drawn as vector paths, replacing the Zodiak serif name in the header, footer, builder and share images. Icon now sits exactly from baseline to the top of the "k". Zodiak font files removed (lighter pages) |
| #34 | Favicon and app icons drop the aubergine background square, so the logo fills the icon and reads clearly in browser tabs. Dark logo on light tabs, inverted (ivory) logo on dark tabs. Same bare mark in `logo.png`, `icon-192.png`, share images and extension icons; iPhone/Android home-screen icons get a plain white backing |
| #33 | Adds `CLAUDE.md` to this repo: the founder's standing instructions (Claude as CTO, plain language, preview + ask before any PR/merge, update this handover in every PR). New chats started on App1 now get them automatically |
| #32 | Logo made minimal (same mark): shorter hairline faders, round dot knobs rising left to right, softer page corners, slimmer gold ribbon. Updated everywhere: `Logo` in `components/Icons.tsx` (nav, footer, builder), `app/icon.svg` favicon, `app/apple-icon.png`, `public/icon-192.png`, `public/icon-maskable-512.png`, `public/logo.png`, share images (`lib/og.tsx`) and the extension icons. The brand film in `marketing/` keeps the old mark (it's a rendered campaign) |
| #31 | Homepage "Career guides that get to the point." now fits one screen: heading with an "All guides →" link, then three equal cards (16:9 covers that shrink on short screens, 2-line descriptions). Section is 653–717px tall on 1280×680 to 1920×960 |
| #30 | Marketing: brand film "Your CV deserves to be seen." Source and production bible in `marketing/brand-film-seen/`: 60 s hero, 30 s / 15 s × 4 hooks (16:9 + 9:16), 25 s Instagram Reel, all native 4K from real UI captures with sample data, original score and sonic logo. No site code changes |
| #29 | Tools menu icons are now minimal line icons (one weight, aubergine on a quiet ivory tile; tile turns aubergine on hover). No gradients or shadows |
| #28 | Nav: Resume builder, Templates, ATS checker and Job tracker now sit under one **Tools** menu with app-style icons (opens on hover or click, Esc closes; on mobile they show as icon tiles at the top of the menu). Jobs, Pricing, Blog stay as links. Blog index: heading + featured guide fit one laptop screen (feature is a full-width card, cover left, text right; the grid below ends in even rows) |
| #27 | SEO/AEO: every page gets a unique keyword-first title under 60 characters, a description under 155, a canonical, hreflang en-IN, Open Graph and Twitter tags (all from one registry, `PAGES` in `lib/seo.ts`). Schema: Organization (brand of Zereh Ventures) + WebSite site-wide, WebApplication (₹0 INR offer) on each tool, BlogPosting with dates and per-post image, BreadcrumbList, ItemList on hubs, FAQPage where FAQs show. robots.txt explicitly allows Google, Bing and AI crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Claude-User, Google-Extended, Applebot-Extended); sitemap uses real content dates. New: `/llms.txt`, `/llms-full.txt`, `/blog/feed.xml` (RSS), web manifest, PNG logo and apple-touch icon, a 404 page with useful links. Tool pages open with a quotable "CV Tweak's free … " sentence and keyword H1s; 7 posts gain a **Short answer** opening and some question-style H2s. Keyword cannibalisation fixed (home = "AI resume builder", `/resume-builder` = "free resume builder"); full map in `docs/SEO_KEYWORDS.md`. `/resume-builder` is now a static page (metadata in the head for every crawler, one H1). Search Console / Bing verification via env vars |
| #26 | Homepage feels like an app: feature demos sit in app windows; the builder demo types job titles live (Data Analyst, Software Engineer…) and the preview updates; the coach demo plays as a real chat (typing dots, messages one by one, loops); "Same experience. Said better." counts the score up and highlights keywords; "Good to know" FAQ is compact (all closed). Original SVG cover art for every blog post (`components/BlogCover.tsx`, one motif per slug, default for new posts) on blog index, posts, related posts and the homepage. All motion respects reduced-motion. Competitor report in `docs/COMPETITOR_ANALYSIS.md` |
| #25 | SEO internal links: footer lists 8 guides; every resume example page links 3 matching guides (fresher pages get fresher guides); "More examples" and blog "related posts" now rotate so every page is linked from others. Spend-cap errors now show "AI isn't available" instead of a misleading input error |
| #24 | Blog: 7 SEO posts from docs/SEO_KEYWORDS.md (resume format for freshers, summary examples, career objective, why should we hire you, skills, headline examples, Naukri profile tips). 11 posts total. Cover letter post skipped (out of scope) |
| #23 | Brand colour blue → aubergine + gold; new logo (resume page with faders + gold ribbon) and Zodiak serif name, everywhere the logo appears. Layout unchanged. Adds this handover doc |
| #22 | Resume examples: 18 new roles (30 total), grouped by field |
| #21 | Jobs: 27 more companies (61 total) |
| #20 | Site health fixes: share images, search snippets, faster homepage |
| #19 | Job matches address the user as "you" |
| #18 | Jobs for you + CV Tweak Autofill Chrome extension |
| #17 | Interview prep from the job description |
| #16 | Resume examples for 12 roles |
| #15 | LinkedIn & Naukri profile optimiser |
| #14 | Word (.docx) download |
| #13 | Recruiter read: what a human notices in a 6-second skim |
| #12 | Resume versions per job + job tracker |
| #11 | Import a resume from PDF or Word |
| #10 | Spotlight Coach: AI resume coaching |
| #9 | Previous logo ("cv" with a tick) |
| #8 | Popup fixes; clearer AI setup error |
| #7 | Private headshot lab: compare AI headshot models |
| #6 | Template customisation, new sections, 16 new layouts |
| #5 | 66 templates with photo designs, recruiter-first rendering, PDF fixes |
| #4 | Premium redesign: identity, fonts, 3D motion |
| #2, #3 | Contact page (Zereh Ventures); Terms, Refund, Shipping pages |
| #1 | First version: builder, ATS checker, AI rewrite, blog |

## 6. In progress

- Nothing in flight. The brand refresh (#23) is live.

## 7. Next up / open items

- **Headshot model bake-off:** waiting on Google Cloud credit.
- **Payments:** not live. The pricing card says "Most popular" on the ₹99 pack
  though nobody can buy yet. Suggest rewording until payments open (founder's call:
  it touches pricing).
- **AI spend:** done. The founder set a **US$100/month cap** in the Anthropic Console
  (December 2026). All AI runs on Claude Opus 5.5, roughly $0.08 per action, so about
  1,000-1,500 AI actions a month. When the cap is hit, AI features error until the month
  resets; the builder and PDF keep working. If usage nears the cap, move simple routes
  (import, job match) to a cheaper model.
- **Chrome extension:** publish it to the Chrome Web Store (founder action, US$5
  fee; steps in `extension/README.md`).
- **Housekeeping:** delete leftover test branches in App1.
- **SEO founder actions (need your accounts):** verify the domain in Google Search Console and
  Bing Webmaster Tools (set the two verification env vars in Vercel, redeploy, click Verify),
  then submit `https://cvtweak.in/sitemap.xml` in both. Check `NEXT_PUBLIC_SITE_URL` in Vercel
  is `https://cvtweak.in` (canonicals and the sitemap use it). Add real social profile links
  when they exist so they can go in the Organization schema (`sameAs`).
- **SEO follow-ups (not done on purpose):** the homepage H1 ("Get your resume shortlisted, not
  skipped.") has no keyword; when the homepage redesign lands, consider "AI resume builder" in
  the H1 or the line under it. Content mismatch to settle: the "what not to put on a resume"
  post says skip the photo unless asked, while the templates FAQ says photos are common in
  India. `/pricing` jumps from H1 to the plan-card H3s (minor).
- **Accounts / sign-in:** described in `PRODUCT.md` but not built.
