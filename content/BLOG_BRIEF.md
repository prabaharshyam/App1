# CV Tweak blog brief (for writers)

CV Tweak is a free resume builder and ATS score checker for job seekers in India
(freshers to experienced). Paid packs add AI rewrites and premium templates:
₹99 for 3 AI rewrites, ₹249 for 10. A headshot generator is coming soon.
Do not claim any other feature.

## Goal
Each post must be the most useful page on the internet for its search, so it earns
Google rankings on merit. Practical, specific, example-rich. India context first
(campus placements, IT services, BCom/BTech/MBA freshers, Naukri/LinkedIn), but
useful to anyone.

## Hard rules
- **No invented facts.** No made-up statistics, studies, surveys, percentages,
  recruiter names, quotes or company policies. If you are not certain a fact is true
  and widely known, phrase it qualitatively ("many recruiters skim first") or leave it out.
- No keyword stuffing. Put the primary keyword in the title, the first 100 words,
  one H2, and the meta description. Use secondary keywords naturally where they fit.
- 1,800–2,500 words. Short paragraphs (2–4 sentences). Scannable H2/H3 structure.
- Plain Markdown only (no HTML). The page renders the title as the H1, so the body
  starts with an intro paragraph, then uses `##` and `###` only.
- Sample answers/scripts go in blockquotes (`>`). Include at least one fill-in-the-blank
  template and one "common mistakes" section.
- Mention CV Tweak at most twice, naturally, where it genuinely helps the reader:
  link `/resume-builder` (free builder) or `/ats-score-checker` (free ATS score).
- Link to 1–2 sibling posts where relevant, using these URLs:
  - `/blog/resume-best-practices-2026`
  - `/blog/how-to-answer-tell-me-about-yourself`
  - `/blog/strengths-and-weaknesses-interview-answers`
  - `/blog/things-not-to-put-on-resume-2026`
- Write in clear, warm, confident English. No fluff intros ("In today's competitive
  job market..."). No em-dash overuse. Avoid generic AI phrasing ("delve", "unlock",
  "game-changer", "navigate the landscape").

## File format (exactly)
Save to `/home/user/Donna/cvtweak/content/blog/<slug>.md`. Frontmatter must be valid
YAML (quote every string value):

```markdown
---
title: "…(55–65 chars, includes primary keyword)…"
description: "…(140–160 chars, includes primary keyword, a reason to click)…"
date: "2026-12-10"
category: "Interview"        # or "Resume"
primaryKeyword: "…"
keywords: ["…", "…", "…"]
readingTime: 9               # minutes, integer
faqs:
  - q: "…"
    a: "…(40–70 words, self-contained answer)…"
  - q: "…"
    a: "…"
---

Intro paragraph…

## First section
…
```

Include 4–5 FAQs that target real "People also ask"-style questions. Do not repeat
the FAQs inside the body (the site renders them separately).
