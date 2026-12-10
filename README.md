# CV Tweak

Free resume builder and ATS score checker for job seekers in India.
Next.js app, deployed on Vercel.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

## Setup on Vercel

- `ANTHROPIC_API_KEY`: add it in Vercel → Project → Settings → Environment Variables.
  Never commit it. Set a monthly spend limit in the Anthropic Console.
- `NEXT_PUBLIC_SITE_URL`: the live domain (used for canonical URLs and the sitemap).
- `NEXT_PUBLIC_PAY_LINK_99` / `NEXT_PUBLIC_PAY_LINK_249`: payment links (until set,
  buy buttons show "Payments opening soon").

SEO keyword plan: `docs/SEO_KEYWORDS.md`.
