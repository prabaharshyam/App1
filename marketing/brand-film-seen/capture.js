// Records the REAL CV Tweak UI (local build of main) in the states the ad needs.
// AI endpoints are answered with fixed, clearly-sample JSON in the exact shape the real API returns,
// so the screens are the true product interface with illustrative data. Nothing is invented about users.
const { chromium } = require('playwright');
const OUT = __dirname + '/ui/';
const BASE = 'http://localhost:3100';

const JD = `Data Analyst, Kestrel Fintech (fictional), Bengaluru. 1-3 years. Must have: SQL, Python, Power BI dashboards, A/B testing, stakeholder management, KPI reporting, data storytelling. Nice to have: Excel automation, statistics.`;

// The "before" CV: same real person-facts as the product's sample (Priya Sharma), written the weak way.
const weak = {
  name: 'Priya Sharma', title: 'Data Analyst', email: 'priya.sharma@email.com', phone: '+91 98765 43210', location: 'Bengaluru, Karnataka', links: '',
  summary: 'Hardworking and dedicated professional seeking a challenging role in a reputed organisation where I can utilise my skills and grow along with the company.',
  experience: [
    { id: 'e1', role: 'Data Analyst', company: 'Finserve Technologies', location: 'Bengaluru', start: 'Jul 2023', end: 'Present',
      bullets: 'Responsible for preparing weekly reports. Used Python to automate them.\nWorked on dashboards for the collections team\nHandled SQL queries and other data related tasks' },
    { id: 'e2', role: 'Analytics Intern', company: 'RetailKart', location: 'Remote', start: 'Jan 2023', end: 'Jun 2023',
      bullets: 'Worked on sales data\nDid basket analysis' },
  ],
  education: [{ id: 'd1', degree: 'B.Tech, Computer Science', school: 'PES University, Bengaluru', start: '2019', end: '2023', score: 'CGPA 8.4' }],
  projects: [{ id: 'p1', name: 'IPL Win Predictor', link: '', bullets: 'Made a cricket prediction model' }],
  skills: 'MS Office, Teamwork, Hardworking, Python, SQL',
  certifications: '', achievements: '', languages: '',
};

const ats = {
  score: 58, verdict: 'Relevant experience, but key skills from this job are missing or buried in vague lines.', roleDetected: 'Data Analyst',
  matchedKeywords: ['Python', 'SQL', 'Data Analyst', 'Dashboards'],
  missingKeywords: ['Power BI', 'A/B testing', 'Stakeholder management', 'KPI reporting', 'Data storytelling', 'Statistics'],
  issues: [
    { severity: 'high', problem: 'Bullets describe duties, not results.', fix: 'Start each line with what you did and what changed because of it.' },
    { severity: 'high', problem: 'Power BI is used in your work but never named.', fix: 'Name the tool where you used it: “Built Power BI dashboards…”.' },
    { severity: 'medium', problem: 'Generic summary.', fix: 'Say your role, years and top three skills in two lines.' },
  ],
  strengths: ['Clear section headings', 'Single-column layout reads cleanly'],
};
const rr = {
  score: 52, decision: 'maybe', firstImpression: 'Looks like a capable analyst, but nothing tells me what she achieved.',
  noticed: ['Data Analyst at Finserve', 'Python and SQL'], buried: [{ item: 'Automated weekly reports', fix: 'Lead with it and say what it saved.' }],
  doubts: [{ issue: 'No results or numbers anywhere', fix: 'Add one concrete outcome per role.' }], topFix: 'Turn duties into outcomes.',
};
const rewrite = {
  summary: 'Data analyst with 2 years of experience in SQL, Python and dashboards, automating reporting so teams can act on their numbers sooner.',
  experience: [
    { bullets: ['Automated weekly KPI reporting with Python, giving the team faster, clearer visibility into key metrics', 'Built dashboards for the collections team to track repayment trends', 'Wrote SQL queries to pull and validate data for [X] business reviews'] },
    { bullets: ['Cleaned and merged regional sales data for analysis', 'Ran a basket analysis to understand which products sell together'] },
  ],
  projects: [{ bullets: ['Built a cricket match outcome prediction model in Python'] }],
  skills: ['SQL', 'Python', 'Dashboards', 'Data analysis', 'MS Office'],
  notes: ['Add the real number of reviews where you see [X].'],
};
const plan = {
  lookingFor: ['Power BI dashboards', 'Automation that saved time', 'Stakeholder impact'],
  questions: [{ target: 'E1', existing: 'Responsible for preparing weekly reports. Used Python to automate them.', why: 'This job asks for KPI reporting. Automation is your strongest proof.',
    question: 'You automated the weekly reports. What changed after that, for you or for the team?', prompts: ['Time saved', 'Who used them'], quickPicks: [] }],
  fromVault: [],
};
const turn = { status: 'ready', reply: 'That is a real result. Here is a line that shows it.', bullet: 'Automated weekly KPI emails with Python, saving the team about 5 hours a week', projectName: '', skills: ['Python', 'KPI reporting'] };

async function ctx(browser, mobile, store) {
  const c = await browser.newContext(mobile
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 4, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }
    : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3, reducedMotion: 'reduce' });
  await c.addInitScript((s) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); sessionStorage.setItem('seeded', '1'); } }, store);
  await c.route('**/api/ats-score', (r) => r.fulfill({ json: ats }));
  await c.route('**/api/recruiter-read', (r) => r.fulfill({ json: rr }));
  await c.route('**/api/rewrite', (r) => r.fulfill({ json: rewrite }));
  await c.route('**/api/coach', async (r) => { const b = JSON.parse(r.request().postData()); await new Promise((x) => setTimeout(x, 300)); r.fulfill({ json: b.action === 'plan' ? plan : turn }); });
  await c.route(/posthog|i\.posthog/, (r) => r.abort());
  return c;
}
const RECTS = {};
async function rects(p, sel, name, texts) {
  RECTS[name] = await p.evaluate(([sel, texts]) => {
    const root = document.querySelector(sel); const R = root.getBoundingClientRect(); const out = { w: R.width, h: R.height, items: {} };
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = walker.nextNode())) {
      for (const t of texts) { const i = n.textContent.indexOf(t); if (i < 0 || out.items[t]) continue;
        const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + t.length); const b = rg.getBoundingClientRect();
        out.items[t] = [b.left - R.left, b.top - R.top, b.width, b.height]; }
    }
    return out;
  }, [sel, texts]);
}
const settle = (p, ms = 700) => p.waitForTimeout(ms);

(async () => {
  const browser = await chromium.launch();
  for (const mobile of [false, true]) {
    const sfx = mobile ? '_m' : '';
    const base = { cvt_resume_v1: JSON.stringify(weak), cvt_template_v1: 'modern', cvt_jd_v1: JD };

    // 1) Builder, filling up section by section (live A4 preview updates)
    const steps = [
      { ...weak, summary: '', experience: [], projects: [], skills: '', education: [] },
      { ...require('./strong.json'), experience: [], projects: [], skills: '', education: [], achievements: '', certifications: '', languages: '' },
      { ...require('./strong.json'), projects: [], skills: '', education: [], achievements: '', certifications: '', languages: '' },
      { ...require('./strong.json'), achievements: '', certifications: '', languages: '' },
      require('./strong.json'),
    ];
    for (let i = 0; i < steps.length; i++) {
      const c = await ctx(browser, mobile, { ...base, cvt_resume_v1: JSON.stringify(steps[i]), cvt_jd_v1: '' });
      const p = await c.newPage(); await p.goto(BASE + '/resume-builder', { waitUntil: 'networkidle' }); await settle(p, 1200);
      if (mobile) { const prev = p.getByRole('button', { name: /preview/i }).first(); if (await prev.count()) { await prev.click().catch(() => {}); await settle(p); } }
      await p.screenshot({ path: `${OUT}builder_${i}${sfx}.png` });
      if (i === steps.length - 1 && !mobile) await p.screenshot({ path: `${OUT}builder_full_page.png`, fullPage: true });
      await c.close();
    }

    // 2) ATS score against the job (weak CV). Tall viewport so the whole modal is in view for a clean cut-out.
    const tall = async (store) => { const c = await ctx(browser, mobile, store); const p = await c.newPage(); if (!mobile) await p.setViewportSize({ width: 1440, height: 1500 }); else await p.setViewportSize({ width: 390, height: 1400 }); await p.goto(BASE + '/resume-builder', { waitUntil: 'networkidle' }); await settle(p, 1000); return [c, p]; };
    {
      const [c, p] = await tall(base);
      await p.locator('.b-paper').first().screenshot({ path: `${OUT}paper_weak${sfx}.png` }).catch(() => {}); await rects(p, '.b-paper', 'paper_weak'+sfx, ['Hardworking and dedicated', 'Responsible for preparing weekly reports', 'Worked on dashboards', 'Handled SQL queries', 'Python', 'SQL', 'dashboards', 'Data Analyst', 'MS Office', 'Teamwork', 'Worked on sales data', 'Did basket analysis', 'Made a cricket prediction model', 'SKILLS', 'EXPERIENCE', 'SUMMARY']);
      await p.locator('button:has-text("ATS score")').first().click(); await settle(p, 1500);
      await p.locator('.modal').first().screenshot({ path: `${OUT}m_ats${sfx}.png` }); await rects(p, '.modal', 'm_ats'+sfx, ['58', 'Keywords you', 'Power BI', 'A/B testing', 'Stakeholder management', 'KPI reporting', 'Data storytelling', 'Statistics', 'Top fixes', 'Bullets describe duties']);
      await p.screenshot({ path: `${OUT}ats${sfx}.png` });
      await c.close();
    }
    // 3) AI rewrite review
    {
      const [c, p] = await tall(base);
      await p.locator('button:has-text("AI rewrite")').first().click(); await settle(p, 1500);
      await p.locator('.modal').first().screenshot({ path: `${OUT}m_rewrite${sfx}.png` }); await rects(p, '.modal', 'm_rewrite'+sfx, ['Responsible for preparing weekly reports', 'Automated weekly KPI reporting', 'Data Analyst, Finserve']);
      await p.screenshot({ path: `${OUT}rewrite${sfx}.png` });
      await c.close();
    }
    // 4) Spotlight Coach conversation
    {
      const [c, p] = await tall(base);
      await p.locator('button:has-text("Spotlight Coach")').first().click(); await settle(p, 900);
      await p.locator('.modal').first().screenshot({ path: `${OUT}m_coach_intro${sfx}.png` });
      await p.locator('.modal button:has-text("Start coaching")').first().click({ force: true }); await settle(p, 2500);
      await p.locator('.modal').first().screenshot({ path: `${OUT}m_coach_q${sfx}.png` }); await rects(p, '.modal', 'm_coach_q'+sfx, ['You automated the weekly reports', 'Type your answer']);
      const box = p.locator('.modal textarea').last();
      await box.fill('Managers got the numbers every Monday without waiting on me. It saved about 5 hours every week.');
      await settle(p, 400);
      await p.locator('.modal').first().screenshot({ path: `${OUT}m_coach_typed${sfx}.png` });
      await p.locator('.modal button:has-text("Send")').first().click({ force: true }); await settle(p, 2500);
      await p.locator('.modal').first().screenshot({ path: `${OUT}m_coach_ready${sfx}.png` }); await rects(p, '.modal', 'm_coach_ready'+sfx, ['Automated weekly KPI emails', 'Add to my resume', 'Managers got the numbers', 'YOUR NEW LINE', 'Your new line']);
      await p.screenshot({ path: `${OUT}coach_ready${sfx}.png` });
      await c.close();
    }
    // 5) The improved resume page on its own
    {
      const [c, p] = await tall({ ...base, cvt_resume_v1: JSON.stringify(require('./strong.json')) });
      await p.locator('.b-paper').first().screenshot({ path: `${OUT}paper_strong${sfx}.png` }).catch(() => {}); await rects(p, '.b-paper', 'paper_strong'+sfx, ['Built Power BI dashboards', 'Wrote SQL queries', 'Automated weekly KPI emails', 'Data analyst with 2 years', 'Finserve Spot Award', 'Priya Sharma']); if (!mobile) { await p.locator('button:has-text("Download PDF")').first().screenshot({ path: `${OUT}btn_download.png` }); }
      await c.close();
    }
  }
  // Homepage hero, both sizes, for the reveal
  for (const mobile of [false, true]) {
    const c = await ctx(browser, mobile, {}); const p = await c.newPage();
    await p.goto(BASE + '/', { waitUntil: 'networkidle' }); await settle(p, 2500);
    await p.screenshot({ path: `${OUT}home${mobile ? '_m' : ''}.png` }); await c.close();
  }
  require('fs').writeFileSync(OUT + 'rects.json', JSON.stringify(RECTS, null, 1));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
