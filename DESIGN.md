---
name: CV Tweak
description: India-first resume builder, ATS score checker and AI rewriter, set in a tailor's cutting room.
colors:
  cloth: "#12352b"
  cloth-2: "#1a4336"
  cloth-deep: "#0b241d"
  cloth-soft: "#3d6b5a"
  chalk: "#f3f2ea"
  chalk-muted: "#b3c3ba"
  tape: "#f2c94c"
  tape-bright: "#f6d464"
  tape-deep: "#e0b22a"
  tape-wash: "#fbefc4"
  gold-ink: "#5c4500"
  baste: "#b8322a"
  baste-wash: "#fbecea"
  paper: "#fcfcfa"
  paper-2: "#f2f4f0"
  paper-3: "#e6eae4"
  card: "#ffffff"
  ink: "#14221d"
  ink-2: "#2b3a34"
  muted: "#56645e"
  rule: "#e0e5df"
  rule-2: "#c8d1ca"
  good: "#17764a"
  bad: "#b3261e"
  warn: "#9a5a00"
typography:
  display:
    fontFamily: "Recia, ui-serif, Georgia, 'Times New Roman', serif"
    fontSize: "clamp(46px, 5.6vw, 80px)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Recia, ui-serif, Georgia, 'Times New Roman', serif"
    fontSize: "clamp(34px, 4.4vw, 54px)"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.012em"
  title:
    fontFamily: "Recia, ui-serif, Georgia, 'Times New Roman', serif"
    fontSize: "clamp(30px, 3.4vw, 42px)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.015em"
  card-title:
    fontFamily: "Recia, ui-serif, Georgia, 'Times New Roman', serif"
    fontSize: "23px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.006em"
  numeral:
    fontFamily: "Recia, ui-serif, Georgia, 'Times New Roman', serif"
    fontSize: "56px"
    fontWeight: 600
    lineHeight: 0.9
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  body:
    fontFamily: "Switzer, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.58
  body-lede:
    fontFamily: "Switzer, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.58
  label:
    fontFamily: "Switzer, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.08em"
  button:
    fontFamily: "Switzer, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "15.5px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.003em"
rounded:
  sheet: "2px"
  label: "3px"
  sm: "4px"
  card: "6px"
spacing:
  gutter: "24px"
  card-pad: "28px"
  head-gap: "56px"
  feature-gap: "72px"
  section: "112px"
  measure: "1200px"
components:
  button-primary:
    backgroundColor: "{colors.tape}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: "0 22px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.tape-bright}"
    textColor: "{colors.ink}"
  button-primary-lg:
    backgroundColor: "{colors.tape}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 28px"
    height: "56px"
  button-primary-sm:
    backgroundColor: "{colors.tape}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.sm}"
    padding: "0 22px"
    height: "48px"
  button-ink-hover:
    backgroundColor: "{colors.cloth}"
    textColor: "{colors.chalk}"
  button-ghost:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 22px"
    height: "48px"
  button-chalk-outline:
    backgroundColor: "transparent"
    textColor: "{colors.chalk}"
    rounded: "{rounded.sm}"
    padding: "0 28px"
    height: "56px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "11px 13px"
  chip:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.cloth}"
    rounded: "{rounded.label}"
    padding: "4px 9px"
  chip-missing:
    backgroundColor: "{colors.baste-wash}"
    textColor: "{colors.baste}"
    rounded: "{rounded.label}"
    padding: "4px 9px"
  label-tape:
    backgroundColor: "{colors.tape}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.label}"
    padding: "4px 8px"
  card-paper:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-pad}"
  card-cloth:
    backgroundColor: "{colors.cloth}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.card}"
    padding: "32px 28px"
  tack-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.label}"
    padding: "16px 18px 14px"
  nav:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.muted}"
    padding: "14px 24px"
  footer:
    backgroundColor: "{colors.cloth-deep}"
    textColor: "{colors.chalk-muted}"
    padding: "72px 24px 40px"
---

# Design System: CV Tweak

## Overview

**Creative North Star: "The Cutting Room"**

CV Tweak is a tailor's cutting room, not a template shop: the resume is cut to the job's measurements. The site is built from two materials. Bottle-green worsted cloth (a fine pinstripe and twill weave drawn in CSS over the cloth colour) carries the moments that sell: the hero, the featured plan, the product stills, the closing band and the footer. White pattern paper carries everything else, with a faint dot-and-cross marking grid on alternating bands and on inner page heads. The product itself, real A4 resume sheets, sits on top of both like work laid on the cutting table.

Colour is disciplined by trade meaning. Measuring-tape yellow is the single action colour and the score instrument: the primary button, the measuring tape that reads the ATS fit, the chalk-marked score. Basting-thread red is reserved for AI changes that are pinned but not yet accepted. Everything else is ink on paper or chalk on cloth. Headlines are set in Recia, a crisp calligraphic serif with the gravity of a fitting-room ledger; text and the small tracked woven-label captions are set in Switzer. Corners are square-cut, rules are hairline, and stitching (dashed lines) is the house ornament.

The density is editorial and calm: generous section breathing room (112px), one idea per band, product shown working rather than results claimed. The visual rejection is explicit and confirmed: no white SaaS page with a blue accent, no split hero with floating stat cards, no glass, no gradients.

**Key Characteristics:**
- Two materials only: worsted cloth for persuasion moments, pattern paper for the ground.
- One action colour (tape yellow), one review colour (basting red).
- Recia serif headlines at weight 500; Switzer text; tracked uppercase woven labels at 11px.
- Square-cut corners (2px to 6px), hairline rules, dashed stitch lines as ornament.
- Real A4 resume sheets as the hero imagery; never stock photography or illustrations.
- Motion is a single authored moment: the tape unrolls to the score once on load.

## Colors

A dark-green-and-chalk tailoring palette with one bright tool colour and one thread colour, on near-white paper.

### Primary
- **Bottle-Green Worsted** (cloth): the brand surface. Hero field, featured plan, product-still swatches, closing band, blog feature card, article aside. Also the solid fill for "Keep", selected filters and selected template outlines. It is the browser theme colour.
- **Cloth Weave Highlight** (cloth-2) and **Deep Cloth** (cloth-deep): the cloth's own tonal steps; deep cloth is the footer.
- **Faded Cloth** (cloth-soft): serif accent words on paper, step numerals, list markers, FAQ hover.

### Secondary
- **Measuring-Tape Yellow** (tape): the only action colour. Primary buttons everywhere, the measuring tape instrument, accent words in the hero headline, footer column labels, tick icons on cloth, text selection. Its hover brightens to **Tape Highlight** (tape-bright); its edge and link underline use **Tape Edge** (tape-deep).
- **Tape Wash** (tape-wash) with **Brass Ink** (gold-ink): the `[X]` placeholder chip that marks a missing number for the user to fill in.

### Tertiary
- **Basting-Thread Red** (baste): AI changes awaiting review. Dashed underline under a tacked line, dashed border on a pending suggestion, the small label on a tack card, missing-keyword chips. On **Baste Wash** (baste-wash) for error notices and missing chips.

### Neutral
- **Pattern Paper** (paper): page ground and nav.
- **Marked Paper** (paper-2): alternating bands under the marking grid, chips, quotes.
- **Chalked Paper** (paper-3): disabled buttons, inline code, "before" badges.
- **Card White** (card): cards, inputs, tack cards; resume sheets are always pure white.
- **Tailor's Ink** (ink): text on paper and text on tape.
- **Ink Second** (ink-2) and **Muted Thread** (muted): body copy on cards, secondary text and captions.
- **Hairline** (rule) and **Seam Line** (rule-2): dividers, card and input outlines.
- **Chalk** (chalk) and **Chalk Muted** (chalk-muted): type on cloth; chalk at 16% alpha draws hairlines on cloth.
- **Status**: good (score up, kept keywords), bad (failing checks), warn. Used only inside tool results.

### Named Rules
**The One Tape Rule.** Measuring-tape yellow means "act" or "measure", nothing else. If it is yellow, it is the primary action, the score instrument, or a highlight on the cloth headline. Never a background band, never a decorative fill.

**The Pinned-Not-Sewn Rule.** Basting red appears only on AI changes that the user has not yet accepted, and on missing items the user must supply. Once accepted, a line is plain ink.

**The Two Materials Rule.** A surface is either cloth (cloth with the worsted weave, chalk type) or paper (paper, optionally with the marking grid, ink type). Cloth without its weave, or a third surface colour, does not exist.

## Typography

**Display Font:** Recia (Indian Type Foundry; weights 500 and 600) with ui-serif, Georgia fallback
**Body Font:** Switzer (Indian Type Foundry; weights 400, 500, 600) with system sans fallback
**Label Font:** Switzer, uppercase, tracked

**Character:** Recia's calligraphic, sharp-serifed forms give headlines the authority of a bespoke tailor's ledger; Switzer is a neutral, highly legible grotesque that keeps forms and dense tool UI quiet. Cabinet Grotesk and General Sans are still loaded but only inside resume templates; they are not brand faces.

### Hierarchy
- **Display** (500, clamp(46px, 5.6vw, 80px), line-height 1, -0.02em): the hero headline only, chalk on cloth, accent words in tape yellow. Words rise into place on load.
- **Headline** (500, clamp(34px, 4.4vw, 54px), 1.06): section heads and the closing band. Inner page heads use clamp(40px, 5.4vw, 66px), max 18ch.
- **Title** (500, clamp(30px, 3.4vw, 42px), 1.08): feature-row heads and the blog feature card.
- **Card Title** (600, 21px to 24px, 1.15): plan names, template names, step titles, post titles (posts at 500). FAQ questions use Recia 500 at clamp(19px, 2vw, 22px).
- **Numeral** (Recia 600, 56px, 0.9, tabular): ATS scores and the tape reading. Prices use Recia 500 at 64px.
- **Body** (400, 17px, 1.58): default text. Ledes at 19px in muted; long-form prose at 18px / 1.72, max 70ch. Paragraphs max 42 to 58ch.
- **Label** (600, 11px, 0.08em, uppercase): woven-label captions: pills, badges, card category tags, tack labels, footer column heads (0.1em, tape yellow).
- **Button** (600, 15.5px; 16.5px large, 14.5px small, 13px extra small).

### Named Rules
**The Serif Speaks First Rule.** Every headline, numeral and question is Recia; every sentence, control and caption is Switzer. Recia never sets body copy or buttons.

**The Woven Label Rule.** Small caps-style captions are Switzer 600, 11px, tracked 0.08em, uppercase, and label something real (a plan, a status, a category). They never sit above a section headline as a kicker.

## Layout

A centred 1200px measure with 24px side gutters. Home and marketing pages stack full-bleed bands of 112px vertical padding, alternating plain paper and marked paper (paper-2 under the dot-and-cross grid, with hairline top and bottom rules); cloth bands interrupt at the hero and close. Section heads are left-aligned (max 720px) with 56px below; a centred variant exists for short statements.

The hero is a two-column grid (equal columns, 56px gap) under the fixed paper nav: copy left, the fitted A4 sheet right. Feature rows are 0.9fr / 1.1fr with a 72px gap, alternating sides, 128px apart. Pricing is three equal columns at 20px gap; templates are three columns (40px by 28px gaps) on home and four in the browser; blog is a three-column grid where the feature post spans two by two. Steps are three columns divided by hairlines under a 1px ink top rule.

Responsive: the nav collapses to a menu toggle at 1060px; the hero stacks at 980px; feature rows, pricing and blog go single-column at 900px; templates go two-up at 900px and one-up at 560px; hero buttons go full width at 560px. On phones the tape and score sit to the left of the sheet with the tack card below it.

## Elevation & Depth

Depth is physical, not atmospheric: paper lies on cloth and casts a real shadow; paper on paper is mostly flat and outlined. Paper cards at rest are flat with a 1px seam-line ring and lift 4px with a soft shadow on hover. Resume sheets, tack cards and product panels sitting on cloth carry a deep, dark drop shadow, because they are objects on a table. No glows, no glass, no coloured shadows.

### Shadow Vocabulary
- **Seam ring** (`box-shadow: 0 0 0 1px #c8d1ca`): cards and plans at rest.
- **Small** (`0 1px 2px rgba(20,34,29,.07), 0 1px 1px rgba(20,34,29,.03)`): ink buttons, template thumbnails.
- **Medium** (`0 1px 2px rgba(20,34,29,.06), 0 10px 24px -10px rgba(20,34,29,.16)`): resting sheets on paper.
- **Large** (`0 2px 4px rgba(20,34,29,.05), 0 26px 50px -22px rgba(20,34,29,.28)`): card hover lift.
- **Extra large** (`0 2px 6px rgba(11,36,29,.08), 0 44px 80px -32px rgba(11,36,29,.45)`): the "after" comparison card, template hover.
- **Sheet on cloth** (`0 2px 4px rgba(0,0,0,.2), 0 40px 70px -30px rgba(0,0,0,.7)`): the hero A4 sheet; panels and tack cards use the same shape slightly lighter.

### Named Rules
**The Object-On-Cloth Rule.** Only things laid on cloth (sheets, panels, tack cards) get a deep drop shadow. On paper, depth is a hairline ring until hover.

## Shapes

Square-cut. Resume sheets and thumbnails are 2px; labels, chips, tack cards and panels 3px; buttons, inputs and focus rings 4px; cards, plans, bands and scenes 6px. The before/after arrow disc is the one round form on marketing pages. The logo mark is a 5px-rounded cloth tile carrying a chalk "CV" in Recia over a short tape-yellow strip with three ink ticks. Edges are hairlines (1px rule or seam line). Dashed lines are the house stitch: the inner stitched edge on primary buttons, the nav link underline, the footer divider, the table-of-contents rule, the prose rule, and the basting underline. A4 ratio (210 / 297) is enforced on every resume surface.

### Named Rules
**The Stitch Rule.** Dashes are thread. Use them for stitched edges, seams and pinned changes; never as a generic "empty state" or decorative pattern.

## Components

### Buttons
Tactile and cut from the material: the primary button is a strip of measuring tape with a stitched edge.
- **Shape:** square-cut (4px radius); heights 48px default, 56px large, 40px small, 32px extra small.
- **Primary (tape):** tape yellow with ink text, 600 weight, an inset 1px ink edge on paper and a soft drop below; a 1px dashed ink stitch line (38% alpha) inset 4px (3px on small sizes). On cloth the inset ink edge is dropped and the drop shadow deepens. Hover brightens to tape highlight and lifts 1px; a trailing arrow nudges 3px right.
- **Ink:** ink fill, chalk text; hover turns cloth green and lifts.
- **Ghost (paper):** card white with an inset seam-line ring; hover darkens the ring to ink.
- **Chalk outline (cloth):** transparent, chalk text, 40% chalk ring; hover full chalk ring and a 6% chalk wash. The hero pairs it with the tape button.
- **Active:** scale 0.985. **Disabled:** chalked paper, muted text, no shadow.
- **Focus:** 2px cloth outline offset 3px; tape yellow on cloth.

### Chips
- **Style:** woven-label strips, 12.5px Switzer 500, 3px radius, marked paper with cloth text and a faint cloth ring.
- **State:** "added" keywords are pale green with good-green text; "missing" keywords are baste wash with dark red text.
- **Labels (pills):** 11px uppercase tracked, white with seam ring; tape-yellow variant for "Best for" / premium; green-on-paper variant.

### Cards / Containers
- **Corner Style:** 6px.
- **Background:** card white on paper; cloth with weave for featured plan, blog feature and article aside.
- **Shadow Strategy:** seam ring at rest, Large shadow plus 4px lift on hover (see Elevation & Depth).
- **Border:** 1px seam-line ring via box-shadow, never a coloured border.
- **Internal Padding:** 28px (plans 32px by 28px; blog feature up to 44px).

### Inputs / Fields
- **Style:** card white, inset 1px seam-line ring, 4px radius, 11px by 13px padding, 15px text; labels 13.5px 600 ink-2 above.
- **Focus:** ring thickens to 1.5px cloth with a 4px pale cloth halo (7% alpha); hover darkens the ring to muted.
- **Error:** notice on baste wash with a red ring and dark red text.

### Navigation
- **Style:** fixed slim paper bar with a hairline bottom rule, 14px padding (10px once scrolled, with a soft shadow). Brand is the logo mark plus "CV Tweak" in Recia 600 at 22px.
- **Links:** Switzer 500, 15px, muted; hover and current page turn ink with a 1.5px dashed cloth underline that draws in from 60% width.
- **Actions:** ghost "Check ATS score" plus tape "Build my resume", both small.
- **Mobile:** under 1060px the links hide behind a 42px square toggle; the menu drops down on paper with hairline-separated 17px rows and a full-width large tape button.

### Footer
Deep cloth with the worsted weave, chalk-muted links that turn chalk on hover, column heads as tape-yellow woven labels, a dashed chalk divider above the legal line. Carries the Zereh Ventures attribution.

### Measuring Tape (signature)
A tailor's tape from 0 to 100, tape yellow with ink ticks every 1, 5 and 10 units and Switzer 600 numerals at 10.5px, drawn entirely in CSS so it stays crisp at any length. Vertical in the hero, down the edge of the A4 sheet; horizontal in the ATS product still. A chalk line marks the score; the hero reading is a Recia 600 56px numeral with a woven-label caption. It unrolls once on load (1.3s clip from the bottom) while the number counts up; static when motion is reduced.

### Tack Card (signature)
One AI rewrite pinned for review: a white 3px card overlapping the sheet's foot, a basting-red woven label led by a short dashed red stitch, the old line struck through in muted, the new line in 500 weight under a dashed red underline, missing numbers as tape-wash `[X]` chips, and a Keep (cloth) / Undo (ringed) pair. Arrives last in the hero sequence.

### Scene (product still)
A cloth swatch (6px, weave, padding clamp(18px, 3vw, 36px)) holding a flat white panel (3px) with a deep shadow: product UI is always presented as paper laid on cloth.

## Do's and Don'ts

### Do:
- **Do** use measuring-tape yellow (#f2c94c) for the one primary action per view, always with ink text and the dashed stitched edge inset 4px.
- **Do** put persuasion moments (hero, featured plan, closing band, product stills, footer) on cloth with its worsted weave, and everything else on paper.
- **Do** mark every unaccepted AI change with basting red: dashed underline (1.5px, offset 4px) or dashed border.
- **Do** set headlines and numerals in Recia 500/600 and keep all controls and text in Switzer.
- **Do** show real A4 resume sheets (pure white, 2px corners, 210/297) as imagery.
- **Do** keep corners between 2px and 6px and dividers as 1px hairlines.
- **Do** honour prefers-reduced-motion: the tape, headline words, reveals and hovers all fall back to static.

### Don't:
- **Don't** use blue accents, a plain white SaaS page, or a split hero with floating stat cards.
- **Don't** use glass (backdrop blur) or gradients on brand surfaces.
- **Don't** use tape yellow as a background band, decoration or for anything that is not an action or a measurement.
- **Don't** use basting red for errors in marketing copy or for decoration; it means "pinned, awaiting your review".
- **Don't** put a kicker or eyebrow label above section headlines.
- **Don't** apply brand fonts, colours or ornaments inside resume documents; resume templates stay ATS-safe and outside this system.
- **Don't** show testimonials, user counts, success rates or company logos until real ones are supplied.
