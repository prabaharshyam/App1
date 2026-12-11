# CV Tweak · "Your CV deserves to be seen." Production bible

Campaign film for YouTube, Instagram Reels and YouTube Shorts (India). Goal: visits to cvtweak.in, resumes started, ATS checks run.
Central line: **You are more than your resume. Make sure your resume shows it.**

---

## 1. What I verified before writing a frame

Source of truth: the live product code (`main` of `prabaharshyam/App1` = cvtweak.in), run locally and driven with a browser.

| Claim used in the ad | Where it is true in the product |
|---|---|
| Free resume builder, free templates, free PDF download | `app/pricing/page.tsx` FAQ ("The full resume builder, N ATS-friendly templates, unlimited PDF downloads…"), builder "Download PDF" |
| ATS score against a job, with missing keywords | `app/api/ats-score` returns `score`, `matchedKeywords`, `missingKeywords`, `issues` |
| 3 free ATS checks a day | `app/ats-score-checker/page.tsx` FAQ, builder limit modal "today's 3 free ATS checks" |
| AI rewrite that never invents facts (uses `[X]` placeholders) | Home FAQ "Will the AI make things up…", rewrite review screen |
| Spotlight Coach asks questions and writes lines from your answers | `app/api/coach` (plan → question → turn → new line), Home FAQ |

**Deliberately not claimed:** paid packs (checkout shows "Payments opening soon"), "no sign-up" (accounts are planned), user numbers, success rates, testimonials, interviews or jobs.

All people, companies and data on screen are fictional samples: Priya Sharma is the product's own built-in sample resume; Kestrel Fintech, Orbitly Retail, Vantora Health and the others are invented. A small on-screen line says so during the product scenes.

---

## 2. Creative decisions (and why)

1. **The person is shown through her screen, not on camera.** The whole story happens on Priya's screens: the 11:48 PM rejection, the résumé file, her typed answer to Spotlight Coach, the 7:42 AM "Application sent". This is the screen-story technique behind some of the best-known tech ads. It is the only way to make this film at a true native 4K with no artificial-looking faces. An AI test still of the character looked good but only came back at 198 px, and stretching it to 4K is exactly what the brief forbids. Section 8 holds a ready shot list and prompts to add live-action or AI-generated human plates later.
2. **Brand colours: night aubergine and gold, not navy and electric blue.** The brief says to use the website's brand as the source of truth, and the live site is aubergine `#2b1a3f`, night `#120b1a` and gold `#d4ae5e` (since the December 2026 rebrand). Navy and blue would make the ad feel like a different company. Gold light becomes the visual metaphor: being "seen" means being lit.
3. **Brand fonts, not Inter/Manrope/Sora.** The headlines use Cabinet Grotesk 800 (site headings), body text uses General Sans (site text), and the wordmark is Zodiak 700 (the logo). These are the brand's real fonts.
4. **The logo animates from its own idea.** The mark is a résumé page with three faders and a gold ribbon. In the film the faders slide up one by one and the ribbon drops: "tweak until shortlisted". The geometry is copied exactly from `components/Icons.tsx`. Nothing is redesigned.
5. **Sonic logo = the faders.** Three rising notes (D, F♯, A), one as each fader locks, then a gold chime for the ribbon. It plays at the reveal and again at the end, so the sound and the mark teach each other.
6. **The real product UI, with sample data.** Every product shot is a capture of the actual builder, ATS report, AI rewrite review and Spotlight Coach (`capture.js`). AI responses were fixed, schema-exact sample JSON, so the screens are real and the content is controlled and honest.
7. **The rewrite example is honest.** The brief's "Responsible for preparing reports → Automated weekly reporting…" would imply the AI invented "automated". So the "before" line contains the fact ("Used Python to automate them") and the caption says "CV Tweak rewrites what you wrote. It never invents facts." The coach scene ends on "…saving the team about 5 hours a week" with the caption "The numbers come from your answers, not from AI." The product's honesty becomes a selling point.
8. **Bookend instead of a job offer.** The film opens on "Not selected" at 11:48 PM and closes on "Application sent" at 7:42 AM. It shows confidence and action, never an interview or an offer.

---

## 3. Hero film, 60 s, shot by shot

| Time | Scene | Picture | Supers | VO (guide) | Sound |
|---|---|---|---|---|---|
| 0.0–5.0 | **Hook** | Macro on a status pill, "In review" → **"Not selected"** (impact at 0.45 s). Slow pull-back with a 3D tilt: a portal of rejections, 11:48 PM. Two rejection toasts stack. Hard cut to a macro of `Priya_CV_final_v3.pdf` with the cursor hovering. | QUALIFIED. / BUT **OVERLOOKED?** | "You have the skills. You have the experience. So why isn't your CV getting noticed?" | Sub boom on the flip, heartbeat, low drone, muted notification dings |
| 5.0–6.6 | Problem a | Endless job listings whip past, tilted in perspective, with motion blur. | | "Sometimes, your experience isn't the problem." | Scroll whoosh, typing |
| 6.6–8.4 | Problem b | Macro on the weak résumé; a soft gold "gaze" skims it and finds nothing to stop on. | A recruiter's first skim | | Restrained kick pulse |
| 8.4–11.0 | Problem c | Illustrative ATS scan: a gold scan line; found words boxed in gold; four missing keywords marked NOT FOUND. | Illustrative ATS scan | "Your resume simply isn't showing your value clearly." | Scan sweep, ticks, low error blips |
| 11.0–13.0 | Problem d | A wall of application tiles: Not selected / No response. | YOUR EXPERIENCE / DESERVES **BETTER.** | | Notification flurry, riser |
| 13.0–19.0 | **Meet CV Tweak** | Darkness splits with a gold light streak. The logo assembles (page, three faders rise, ribbon drops); "CV Tweak" in Zodiak; the homepage rises in a browser window with a push-in. | MEET CV TWEAK · cvtweak.in | "Meet CV Tweak. Your smarter way to build, check, and improve your resume." | Riser → impact → shimmer → **sonic logo** |
| 19.0–23.3 | **Build** | The real builder fills section by section (5 captured states), live A4 preview. | BUILD A RESUME THAT **STANDS OUT** | "Build a resume that stands out." | Clicks, typing, pluck arpeggio, kick |
| 23.3–27.6 | **ATS** | The real ATS report (58/100); the camera pans to "Keywords you're missing", lit by a gold frame. | KNOW WHAT YOUR RESUME IS **MISSING** · *3 free checks a day* | "See exactly what it's missing for the job." | Ding + shimmer on the highlight |
| 27.6–31.8 | **Rewrite** | The real rewrite review card blurs back; the "before" line is struck through; the "after" line assembles word by word, with key words in gold. | TURN YOUR EXPERIENCE INTO **IMPACT** · *Illustrative. Never invents facts.* | "Turn your experience into impact." | Pen scratch, shimmer |
| 31.8–36.2 | **Spotlight Coach** | The real coach: question → Priya's typed answer → "Your new line" glows gold. | BRING YOUR ACHIEVEMENTS TO **LIGHT** · *Numbers come from your answers* | "And let Spotlight Coach bring your achievements to light." | Typing, send click, success chime |
| 36.2–39.9 | **Transformation** | Dawn: the room warms, rays and dust motes. The improved résumé glides past and a light sweep finds the real results. | YOUR POTENTIAL. **BETTER PRESENTED.** | "Your skills. Your achievements. Your story." | Music lifts to G–D–Bm–A |
| 39.9–43.6 | | "Download PDF" is pressed → `Priya_Sharma_Data_Analyst.pdf ✓`. The same portal as the opening, now 7:42 AM: **Application sent**. | | "Presented with clarity." | Click, ding, chime |
| 43.6–47.0 | Message | Clean frame, held chord. | YOU ARE MORE THAN YOUR **RESUME.** / MAKE SURE YOUR RESUME **SHOWS IT.** | (silence: let it land) | Low boom, piano |
| 47.0–60.0 | **End** | The résumé page shrinks and becomes the logo's page; the faders rise and the ribbon drops; the wordmark locks up; the end card holds about 8 s. | YOUR CV DESERVES TO BE **SEEN.** / Build your resume. Check your ATS score. / **[START FOR FREE]** / cvtweak.in | "Don't let a weak resume speak for your potential. … Build smarter. Apply with confidence. Start with CV Tweak." | Sonic logo, boom, D-major resolve |

**Camera language:** macro push-ins (hook, skim), a whip-scroll (listings), 3D-tilted windows that settle (product), slow dolly pans across cards (ATS), a pull-back (hook), a match-cut (résumé page → logo page). No two consecutive shots share an angle.

**Grade:** deep blacks, aubergine mid-shadows, gold highlights. The night scenes are cool (screen spill); the dawn scenes are warm (gold rays). Fine film grain, a soft vignette and a gentle bloom on the light streaks.

---

## 4. Cut-downs and hook tests

| Cut | Structure (s) |
|---|---|
| 30 s | Hook 4.2 → Meet 2.8 → Build 3.0 → ATS 3.5 → Rewrite 3.3 → Coach 3.6 → Transform 3.6 → End 6.0 |
| 25 s Instagram Reel (vertical) | Hook 3.6 → Meet 2.2 → Build 2.6 → ATS 3.2 → Rewrite 3.0 → Coach 3.2 → End 7.2 (post kit: `REEL_POST.md`) |
| 15 s | Hook 4.0 → Logo 1.6 → ATS 3.2 → Coach 2.2 → End 4.0 ("CV Tweak shows what your resume is missing, and helps you fix it." / "Start free at cvtweak.in") |

Each length has four openings (same body after the hook):

| Hook | Super / VO | Picture |
|---|---|---|
| **H: Qualified** (hero) | "So why isn't your CV getting noticed?" | Not selected → rejection toasts → the CV file |
| **A: Pain** | "Applied to 50 jobs. Still waiting for that one callback?" | An applications counter runs 1 → 50 over an endless list of rejections |
| **B: Realisation** | "Your resume might be hiding your best achievements." | Macro on the weak résumé; gold beams light up the vague lines |
| **C: Curiosity** | "Would your resume match the job you're applying for?" | Job description vs résumé: matched skills turn green, missing ones red, then a gold "?" |

**Test plan (recommended):**
- Run all four hooks at 15 s on Reels/Shorts first, with equal budget and the same audience (India, 21–30, job-seeking interests).
- Judge after about 3,000 impressions each on: 3-second hold rate (does the hook stop the scroll?), ThruPlay rate, then cost per landing-page view on cvtweak.in.
- Put the winning hook on the 30 s and 60 s for YouTube.
- Use UTM links per cut, e.g. `cvtweak.in/?utm_source=instagram&utm_medium=reels&utm_campaign=seen&utm_content=15s_hookA`, so PostHog shows which version produced résumés and ATS checks, not just clicks.

---

## 5. Voiceover: script for the human voice artist

The guide track in the files is synthetic text-to-speech (a warm, neutral female voice; "resume" is forced to the noun "résumé"), used to lock timing. **Replace it with a professional Indian-English voice before paid spend.** Brief for the artist: a warm voice aged 25–35, Indian English, confident and controlled, never "announcer". Recorded dry at 48 kHz / 24-bit, one file per line, named as below.

| File | Line | Starts at (60 s) | Fits in |
|---|---|---|---|
| h1 | You have the skills. You have the experience. | 0.20 | 2.6 s |
| h2 | So why isn't your CV getting noticed? | 3.00 | 2.7 s |
| p1 | Sometimes, your experience isn't the problem. | 6.00 | 2.8 s |
| p2 | Your resume simply isn't showing your value clearly. | 9.05 | 3.3 s |
| i1 | Meet CV Tweak. | 13.90 | 1.5 s |
| i2 | Your smarter way to build, check, and improve your resume. | 15.55 | 3.4 s |
| d1 | Build a resume that stands out. | 19.30 | 2.0 s |
| d2 | See exactly what it's missing for the job. | 23.55 | 2.7 s |
| d3 | Turn your experience into impact. | 27.90 | 2.1 s |
| d4 | And let Spotlight Coach bring your achievements to light. | 32.00 | 3.1 s |
| t1 | Your skills. Your achievements. Your story. | 37.40 | 2.5 s |
| t2 | Presented with clarity. | 40.40 | 1.6 s |
| e1 | Don't let a weak resume speak for your potential. | 47.50 | 2.9 s |
| e2 | Build smarter. Apply with confidence. | 51.30 | 2.5 s |
| e3 | Start with CV Tweak. | 54.40 | 1.6 s |
| hA / hB / hC | (hook lines, section 4) | 0.25 | 3.8 s |
| s15a / s15b | (15 s lines, section 4) | 4.15 / 11.45 | 4.0 / 2.4 s |

To swap in the real voice: drop the files into `build/vo/` with the same names, run `python3 audio.py <cut>` and then `python3 assemble.py`. The picture does not change.

---

## 6. Brand and type spec

- Colours: night `#08050c` / `#120b1a`, aubergine `#2b1a3f` / `#3b2656`, gold `#d4ae5e` (highlight `#f0d595`), ivory type `#f5efe4`, muted `#b8adc4`.
- Headlines: Cabinet Grotesk 800, uppercase, tracking −0.01em; one gold key word per super.
  - Sizes on a 1080-high frame: 124–128 px for hooks, 82–84 px for product scenes. On a 1920-high (vertical) frame: 84–112 px.
- Labels: General Sans 600, tracking 0.18em, gold. Captions: General Sans 500 at 55% ivory.
- Wordmark: "CV Tweak" in Zodiak 700, ivory, with the logo mark (ivory page, night cut-outs, gold ribbon).
- Vertical safe area: nothing important above 180 px or below 1,500 px of 1,920, and the end card is centred, so the Reels/Shorts interface never covers the copy.

---

## 7. Technical delivery

| File | Spec |
|---|---|
| `CVTweak_Hero_60s_16x9_3840x2160.mp4` | 4K UHD 3840×2160, 30 fps, H.264 High, CRF 16, BT.709, AAC 320 kbps 48 kHz stereo, −14 LUFS, ≤ −1.5 dBTP |
| `…_9x16_2160x3840.mp4` | Vertical master recomposed (not cropped): phone-UI captures, stacked layouts, centred supers |
| 30 s × 4 hooks, 15 s × 4 hooks, 25 s Reel | Same specs; hooks in both orientations, the Reel vertical only (19 masters in total) |
| `preview/*_1080p.mp4` | Lightweight copies for review on a phone |
| `captions/*.srt` | Subtitles for sound-off viewing (upload as captions on YouTube; Reels auto-captions can be edited to match) |

Everything is rendered natively at 4K from vector type, HTML/CSS and real UI captured at 3–4× pixel density. Nothing is upscaled.

**Pipeline:** `capture.js` (real UI) → `narration.py` (guide VO) → `cuts.py` (edit plan) → `film.html` + `render.js` (frame-accurate 4K render) → `audio.py` (original score, sound design, mix) → `assemble.py` (masters, previews, captions).

---

## 8. Optional live-action / AI human plates

If budget allows a shoot or a high-resolution video model, these four plates slot in with no other changes (replace the matching seconds):

1. **0.0–1.4, night close-up.** A young Indian woman (mid-20s, natural look, cotton kurta top) in three-quarter profile, lit only by a laptop. Her expression is quiet disappointment, the city bokeh behind her is warm, and the shadows are aubergine. Use a 50 mm lens at T2 with a slow push-in.
2. **3.4–5.0, over the shoulder.** Her hand on the trackpad, the CV file on screen, shallow depth of field.
3. **36.2–37.8, dawn.** The same room at sunrise with gold light across the desk; she sits up and reads, with a small confident exhale.
4. **42.0–43.6, exit.** She walks into a sunlit office lobby (back three-quarter, slow motion, 48 fps conformed to 30).

The rule: never show an interview offer or a celebration. Confidence, not outcome.

---

## 9. Creative director QC

| Check | Verdict |
|---|---|
| First 3 seconds stop the scroll | Yes. The verdict flips on frame 14 with a sub impact, and "QUALIFIED. BUT OVERLOOKED?" lands by 2.5 s |
| Emotional arc | Frustration (11:48 PM) → realisation (skim, scan) → discovery (light, logo) → transformation (dawn) → confidence (7:42 AM, sent) → action (end card) |
| Product easy to understand | Four numbered moments, one verb each: build, check, rewrite, coach |
| Product accuracy | All UI is the real product; the data is sample data and labelled |
| Premium feel | Brand fonts, restrained palette, real depth and light, original score and sonic logo |
| Mobile readability | Supers 84 px+ on the vertical frame; captions provided |
| Claims | No numbers about users, no guarantees, no paid offers |
| Resolution | Native 3840×2160 / 2160×3840 |
| **Open risk** | The guide VO is synthetic. Record the human VO (section 5) before paid media. |
