import { DECLARATION, uid, type Resume } from "./resume";

/* Role-based resume examples (SEO pages at /resume-examples/[slug]). Every person, company and number here is fictional. */

export type RoleExample = {
  slug: string;
  role: string;
  /** Who the example is for, e.g. "2 years' experience" or "Fresher". */
  level: string;
  template: string;
  intro: string;
  resume: Resume;
  summaryTip: string;
  bullets: { weak: string; strong: string }[];
  skills: string[];
  tips: string[];
  faqs: { q: string; a: string }[];
};

const job = (role: string, company: string, location: string, start: string, end: string, bullets: string[]) =>
  ({ id: uid(), role, company, location, start, end, bullets: bullets.join("\n") });
const edu = (degree: string, school: string, start: string, end: string, score: string) => ({ id: uid(), degree, school, start, end, score });
const proj = (name: string, link: string, bullets: string[]) => ({ id: uid(), name, link, bullets: bullets.join("\n") });
const lines = (...l: string[]) => l.join("\n");

export const EXAMPLES: RoleExample[] = [
  {
    slug: "software-engineer",
    role: "Software Engineer",
    level: "2–4 years' experience",
    template: "cobalt",
    intro: "A software engineer resume has to prove two things fast: what you built, and how well it runs. Lead every role with shipped work and its effect on users, speed or cost, then list the stack recruiters filter by.",
    resume: {
      name: "Arjun Nair", title: "Software Engineer (Backend)", email: "arjun.nair@example.com", phone: "+91 98450 11223", location: "Bengaluru, Karnataka",
      links: "linkedin.com/in/arjun-nair-dev · github.com/arjunnair",
      summary: "Backend engineer with 3 years building payment and order services in Java and Spring Boot. Cut API latency by 40% and shipped a refunds service handling 2 lakh requests a day. Comfortable owning a service from design to on-call.",
      experience: [
        job("Software Engineer II", "PayNest Fintech", "Bengaluru", "Apr 2024", "Present", [
          "Designed and built a refunds service in Spring Boot and Kafka that now handles 2 lakh requests a day with 99.95% uptime",
          "Reduced p95 checkout API latency from 480 ms to 290 ms by adding Redis caching and fixing N+1 queries",
          "Led migration of 3 services from EC2 to Kubernetes (EKS), cutting infra cost by about 18%",
          "Mentor 2 junior engineers and run the team's weekly code-review session",
        ]),
        job("Software Engineer", "Kodeworks IT Services", "Pune", "Jul 2022", "Mar 2024", [
          "Built REST APIs for a logistics client's shipment tracking used by 300+ warehouses",
          "Wrote integration tests that raised coverage from 45% to 78% and caught 2 release-blocking bugs",
          "Automated deployments with GitHub Actions, taking releases from half a day to 20 minutes",
        ]),
      ],
      education: [edu("B.Tech, Computer Science and Engineering", "College of Engineering, Pune", "2018", "2022", "CGPA 8.1")],
      projects: [proj("ratelimit-go", "github.com/arjunnair/ratelimit-go", ["Open-source token-bucket rate limiter in Go, 400+ GitHub stars"])],
      skills: "Java, Spring Boot, Go, SQL, PostgreSQL, Redis, Kafka, Docker, Kubernetes, AWS, REST APIs, Microservices, System design, Git",
      certifications: "AWS Certified Developer – Associate",
      achievements: "PayNest 'Ship It' award, 2024, for the refunds service",
      languages: "English, Hindi, Malayalam",
    },
    summaryTip: "Name your specialism (backend, frontend, full-stack, mobile), your main stack and one measurable thing you shipped. Skip 'passionate coder'.",
    bullets: [
      { weak: "Worked on backend APIs for the checkout team.", strong: "Reduced p95 checkout API latency from 480 ms to 290 ms by adding Redis caching and fixing N+1 queries." },
      { weak: "Responsible for deployments.", strong: "Automated deployments with GitHub Actions, taking releases from half a day to 20 minutes." },
      { weak: "Wrote unit tests.", strong: "Raised test coverage from 45% to 78%, catching 2 release-blocking bugs before production." },
    ],
    skills: ["Java", "Spring Boot", "Python", "Go", "SQL", "PostgreSQL", "Redis", "Kafka", "Docker", "Kubernetes", "AWS", "REST APIs", "Microservices", "System design", "CI/CD", "Git"],
    tips: [
      "Put a GitHub or portfolio link in the header. Pin your best 2–3 repos so the first click lands on real work.",
      "Write bullets as action + what you built + measurable result (latency, uptime, users, cost, time saved).",
      "Mirror the job's stack wording exactly: 'Spring Boot' not 'Spring', 'Kubernetes' not 'container orchestration'.",
      "For service companies, name the client's industry and the scale ('300+ warehouses'), even if the client name is confidential.",
      "Keep it to one page under 5 years of experience. Drop school marks once you have a degree and a job.",
    ],
    faqs: [
      { q: "Should I list every programming language I know?", a: "No. List the ones you could be interviewed on today, with the job's must-haves first. A long list of half-known languages makes interviewers probe the weakest one." },
      { q: "Do I need a projects section with work experience?", a: "Only if a project shows something your jobs don't, like an open-source library or a tool people use. One strong project beats three tutorial clones." },
    ],
  },
  {
    slug: "fresher",
    role: "Fresher (Engineering Graduate)",
    level: "Fresher",
    template: "signet",
    intro: "With no full-time job yet, a fresher resume sells potential through proof: projects, internships, results in competitions and skills you have actually used. Put education first and make every project read like work.",
    resume: {
      name: "Sneha Kulkarni", title: "Computer Science Graduate", email: "sneha.kulkarni@example.com", phone: "+91 90110 44556", location: "Nagpur, Maharashtra",
      links: "linkedin.com/in/sneha-kulkarni · github.com/snehak",
      summary: "Computer Science graduate (2025) who has built and deployed 3 full-stack web apps with React and Node.js. Interned at a SaaS startup, where my reporting feature is now used by 40+ client accounts. Looking for a software developer role.",
      experience: [
        job("Software Development Intern", "Brightloop SaaS", "Remote", "Jan 2025", "Jun 2025", [
          "Built a CSV export and scheduled-report feature in React and Node.js, now used by 40+ client accounts",
          "Fixed 25+ bugs from the support queue and wrote tests for each fix",
        ]),
      ],
      education: [
        edu("B.E., Computer Science", "Shri Ramdeobaba College of Engineering, Nagpur", "2021", "2025", "CGPA 8.6"),
        edu("Class XII (HSC)", "Somalwar Junior College, Nagpur", "2019", "2021", "88%"),
      ],
      projects: [
        proj("CampusKart – student marketplace", "campuskart.example.com", ["React, Node.js and MongoDB app for buying and selling used books; 600+ students signed up in the first semester"]),
        proj("Bus arrival predictor", "github.com/snehak/bus-eta", ["Python model using city bus GPS data, predicting arrival within 3 minutes for 82% of trips"]),
      ],
      skills: "JavaScript, React, Node.js, Express, MongoDB, SQL, Python, Git, HTML, CSS, Data structures and algorithms",
      certifications: "NPTEL: Programming, Data Structures and Algorithms using Python (Elite)",
      achievements: "Finalist, Smart India Hackathon 2024 (team of 6)",
      languages: "English, Hindi, Marathi",
      declaration: DECLARATION,
    },
    summaryTip: "Say what you are (degree and year), the strongest proof you have (a project with users, an internship result) and the role you want. Never start with 'Seeking a challenging position'.",
    bullets: [
      { weak: "Made an e-commerce website as a college project.", strong: "Built a React and Node.js marketplace for used books; 600+ students signed up in the first semester." },
      { weak: "Did an internship at a startup.", strong: "Built a scheduled-report feature during my internship that is now used by 40+ client accounts." },
      { weak: "Participated in hackathons.", strong: "Finalist in Smart India Hackathon 2024 with a team of 6." },
    ],
    skills: ["Java", "Python", "JavaScript", "React", "Node.js", "SQL", "MongoDB", "Git", "Data structures", "Algorithms", "OOP", "HTML", "CSS"],
    tips: [
      "Education goes first for freshers. Show CGPA if it is 7 or above; add Class XII only if the recruiter or campus drive asks for it.",
      "Treat projects like jobs: what you built, the tech, and a number (users, accuracy, speed).",
      "Add GitHub and LinkedIn links. Make sure the GitHub repos have a README with screenshots.",
      "Cut the 'Objective' line, hobbies like 'listening to music', and personal details such as religion or father's name unless asked.",
      "Keep it to one page. Recruiters at campus drives spend seconds per resume.",
    ],
    faqs: [
      { q: "Should a fresher resume have a declaration?", a: "Many Indian companies and government roles still expect it, so it does no harm to keep one line at the end. Private companies rarely read it." },
      { q: "What if I have no internship?", a: "Lead with projects, hackathons, open-source contributions or freelance work. A project with real users is as convincing as an internship." },
    ],
  },
  {
    slug: "data-analyst",
    role: "Data Analyst",
    level: "1–3 years' experience",
    template: "modern",
    intro: "Hiring managers want to see that your analysis changed a decision. Show the business question, the tool you used and what happened next, and list SQL, Excel and a BI tool where the ATS can find them.",
    resume: {
      name: "Priya Sharma", title: "Data Analyst", email: "priya.sharma@example.com", phone: "+91 98765 43210", location: "Bengaluru, Karnataka",
      links: "linkedin.com/in/priyasharma · github.com/priyasharma",
      summary: "Data analyst with 2 years in fintech, turning loan and payments data into dashboards that teams use daily. Replaced 6 manual Excel reports with Power BI and automated weekly KPIs in Python, saving 5 hours a week.",
      experience: [
        job("Data Analyst", "Finserve Technologies", "Bengaluru", "Jul 2023", "Present", [
          "Built Power BI dashboards for the collections team, replacing 6 manual Excel reports",
          "Wrote SQL queries tracking repayment trends across 40,000+ loan accounts; flagged a segment that cut overdue cases by 9%",
          "Automated weekly KPI emails with Python, saving the team about 5 hours a week",
        ]),
        job("Analytics Intern", "RetailKart", "Remote", "Jan 2023", "Jun 2023", [
          "Cleaned and merged sales data from 3 regional systems",
          "Presented a basket analysis that shaped festive-season product bundles",
        ]),
      ],
      education: [edu("B.Tech, Computer Science", "PES University, Bengaluru", "2019", "2023", "CGPA 8.4")],
      projects: [proj("IPL Win Predictor", "github.com/priyasharma/ipl", ["Logistic-regression model predicting match outcomes from live score data, 78% accuracy on the 2023 season"])],
      skills: "SQL, Python, Pandas, Power BI, Excel, Statistics, A/B testing, Data visualisation, Stakeholder communication",
      certifications: "Microsoft PL-300: Power BI Data Analyst\nGoogle Data Analytics Professional Certificate",
      languages: "English, Hindi, Kannada",
    },
    summaryTip: "Name your domain (fintech, retail, healthcare), your core tools and one analysis that saved time or money.",
    bullets: [
      { weak: "Created dashboards in Power BI.", strong: "Built Power BI dashboards for the collections team, replacing 6 manual Excel reports." },
      { weak: "Analysed customer data using SQL.", strong: "Analysed repayment trends across 40,000+ accounts in SQL and flagged a segment that cut overdue cases by 9%." },
      { weak: "Prepared weekly reports.", strong: "Automated weekly KPI emails in Python, saving the team about 5 hours a week." },
    ],
    skills: ["SQL", "Excel", "Power BI", "Tableau", "Python", "Pandas", "Statistics", "A/B testing", "Data cleaning", "Data visualisation", "Dashboards", "Stakeholder communication"],
    tips: [
      "Write 'SQL', 'Excel' and your BI tool (Power BI or Tableau) exactly as the job post does. These are the filters recruiters use.",
      "Each bullet should answer: what question, what tool, what changed. 'Created dashboards' alone says nothing.",
      "Link a GitHub or Tableau Public portfolio with one clean case study.",
      "If you moved from another field, lead with analysis you did there (sales reports, MIS) rather than your old job title.",
    ],
    faqs: [
      { q: "Do certifications matter for data analyst jobs?", a: "They help freshers and career switchers get past filters, especially Microsoft PL-300 or Google Data Analytics. With experience, real results count for far more." },
      { q: "Should I include Python if the job only asks for SQL and Excel?", a: "Yes, if you can use it. It shows you can automate, which is a common reason one analyst gets picked over another." },
    ],
  },
  {
    slug: "accountant",
    role: "Accountant",
    level: "3–5 years' experience",
    template: "classic",
    intro: "Accounting recruiters scan for the work you own (GST, TDS, reconciliations, month-end close), the software you use and how accurately and quickly you deliver. Numbers about volume and deadlines make you stand out.",
    resume: {
      name: "Ramesh Iyer", title: "Accountant", email: "ramesh.iyer@example.com", phone: "+91 94440 22334", location: "Chennai, Tamil Nadu",
      links: "linkedin.com/in/ramesh-iyer-accounts",
      summary: "Accountant with 4 years handling GST, TDS, payables and month-end close for a ₹120 crore manufacturer. Brought month-end close from 9 days to 5 and have filed every GST return on time for 3 years. Fluent in Tally Prime and SAP FICO.",
      experience: [
        job("Accountant", "Sundaram Auto Components Pvt Ltd", "Chennai", "Jun 2022", "Present", [
          "Own GSTR-1, GSTR-3B and annual GSTR-9 filings; every return filed on time since 2022",
          "Cut month-end close from 9 days to 5 by standardising reconciliations and accrual checklists",
          "Reconcile 6 bank accounts and 300+ vendor ledgers monthly; recovered ₹14 lakh of excess vendor payments",
          "Prepare TDS returns and Form 16A for 180+ vendors and support statutory audits with zero major findings",
        ]),
        job("Junior Accountant", "K. Raghavan & Associates (Chartered Accountants)", "Chennai", "Jul 2020", "May 2022", [
          "Kept books in Tally for 25+ small business clients",
          "Prepared GST returns and income tax computations for individuals and firms",
        ]),
      ],
      education: [
        edu("M.Com", "Loyola College, Chennai", "2018", "2020", "72%"),
        edu("B.Com", "Loyola College, Chennai", "2015", "2018", "76%"),
      ],
      projects: [],
      skills: "GST, TDS, Accounts payable, Bank reconciliation, Month-end close, Tally Prime, SAP FICO, Advanced Excel, Statutory audit, Financial reporting",
      certifications: "CMA Intermediate (cleared)\nGST Practitioner certification, NACIN",
      languages: "English, Tamil, Hindi",
      declaration: DECLARATION,
    },
    summaryTip: "State the size of books you handle, the compliance you own and one accuracy or speed result.",
    bullets: [
      { weak: "Handled GST filing.", strong: "Own GSTR-1, GSTR-3B and GSTR-9 filings; every return filed on time since 2022." },
      { weak: "Did bank reconciliations.", strong: "Reconcile 6 bank accounts and 300+ vendor ledgers monthly; recovered ₹14 lakh of excess payments." },
      { weak: "Involved in month-end closing.", strong: "Cut month-end close from 9 days to 5 by standardising reconciliations and accrual checklists." },
    ],
    skills: ["GST", "TDS", "Tally Prime", "SAP FICO", "Zoho Books", "Accounts payable", "Accounts receivable", "Bank reconciliation", "Month-end close", "Advanced Excel", "Statutory audit", "Financial reporting"],
    tips: [
      "Name the software exactly: Tally Prime, SAP FICO, Zoho Books, Oracle. Recruiters filter by it.",
      "Give scale: turnover of the company, number of vendors, ledgers or entities you handle.",
      "Show accuracy and timeliness: returns filed on time, audit findings, close time reduced.",
      "List CA, CMA or CS progress (Inter cleared, Final appearing) near the top. It is a strong filter in Indian finance hiring.",
    ],
    faqs: [
      { q: "Should I mention my CA attempts?", a: "Mention what you have cleared (for example, CA Intermediate, both groups). You don't need to list attempts." },
      { q: "Is Tally still worth listing?", a: "Yes. Most Indian SMEs and CA firms use Tally Prime, and many job posts filter for it." },
    ],
  },
  {
    slug: "sales-executive",
    role: "Sales Executive",
    level: "2–4 years' experience",
    template: "milestone",
    intro: "Sales is the easiest job to prove on paper: targets, achievement percentages, revenue, new accounts. A sales resume without numbers looks like a sales resume with bad numbers.",
    resume: {
      name: "Vikram Singh", title: "Sales Executive (B2B)", email: "vikram.singh@example.com", phone: "+91 98110 66778", location: "Gurugram, Haryana",
      links: "linkedin.com/in/vikram-singh-sales",
      summary: "B2B sales executive with 3 years selling SaaS and office equipment to SMEs in Delhi NCR. Hit 118% of annual target in 2024 and opened 42 new accounts. Strong at cold outreach, demos and closing ₹2–10 lakh deals.",
      experience: [
        job("Sales Executive", "OfficeEdge Solutions", "Gurugram", "May 2023", "Present", [
          "Achieved 118% of the ₹1.2 crore annual target in 2024, ranked #2 of 14 executives in North India",
          "Opened 42 new SME accounts through cold calling, LinkedIn outreach and referrals",
          "Cut average sales cycle from 45 to 32 days by running product demos in the first meeting",
          "Keep CRM (Zoho) pipeline updated daily; forecast accuracy within 10% for 4 straight quarters",
        ]),
        job("Inside Sales Associate", "Tally Edge Learning", "Noida", "Aug 2021", "Apr 2023", [
          "Made 80+ calls a day and converted 14% of leads into paid course enrolments, against a team average of 9%",
          "Won 'Top Closer' twice in 2022",
        ]),
      ],
      education: [edu("BBA, Marketing", "Guru Gobind Singh Indraprastha University, Delhi", "2018", "2021", "68%")],
      projects: [],
      skills: "B2B sales, Lead generation, Cold calling, Product demos, Negotiation, Key account management, Zoho CRM, Salesforce, MS Excel",
      certifications: "",
      achievements: "President's Club, OfficeEdge Solutions, 2024",
      languages: "English, Hindi, Punjabi",
    },
    summaryTip: "Lead with your best target achievement, what you sell and to whom (B2B/B2C, SME/enterprise), and the deal size.",
    bullets: [
      { weak: "Responsible for achieving sales targets.", strong: "Achieved 118% of the ₹1.2 crore annual target in 2024, ranked #2 of 14 executives in North India." },
      { weak: "Generated new clients.", strong: "Opened 42 new SME accounts through cold calling, LinkedIn outreach and referrals." },
      { weak: "Handled customer calls.", strong: "Converted 14% of leads into paid enrolments against a team average of 9%." },
    ],
    skills: ["B2B sales", "B2C sales", "Lead generation", "Cold calling", "Negotiation", "Closing", "Key account management", "CRM", "Salesforce", "Zoho CRM", "Field sales", "Channel sales"],
    tips: [
      "Put target achievement (% and ₹) in the first bullet of every role.",
      "Say what you sold, to whom and the typical deal size. 'Sales of software' is too vague.",
      "Rankings work well: '#2 of 14 executives', 'Top Closer twice'.",
      "Name your CRM. Many companies filter for Salesforce or Zoho experience.",
    ],
    faqs: [
      { q: "What if I missed my target?", a: "Show what you did achieve (new accounts, conversion rate, biggest deal) and the market context. Leaving out targets entirely raises more questions." },
      { q: "Is a sales resume one page?", a: "Yes, for under 8 years of experience. Recruiters want your numbers quickly, not long descriptions." },
    ],
  },
  {
    slug: "hr-executive",
    role: "HR Executive",
    level: "2–4 years' experience",
    template: "spotlight",
    intro: "An HR resume should read like the work of someone who makes hiring and people operations faster and smoother. Show hiring volumes, time-to-hire, attrition or process fixes, plus the HRMS tools you run.",
    resume: {
      name: "Ayesha Khan", title: "HR Executive (Talent Acquisition)", email: "ayesha.khan@example.com", phone: "+91 98300 77889", location: "Hyderabad, Telangana",
      links: "linkedin.com/in/ayesha-khan-hr",
      summary: "HR executive with 3 years in end-to-end recruitment and onboarding for a 900-person IT services firm. Closed 140+ hires in 2024 and cut average time-to-hire from 38 to 26 days. Hands-on with Naukri Resdex, LinkedIn Recruiter and Keka.",
      experience: [
        job("HR Executive – Talent Acquisition", "Zentrix IT Services", "Hyderabad", "Mar 2023", "Present", [
          "Closed 140+ hires in 2024 across tech and support roles, from sourcing to offer",
          "Cut average time-to-hire from 38 to 26 days by setting interview slots with panels in advance",
          "Built a referral programme that now brings in 22% of hires at no agency cost",
          "Run onboarding for 15–20 joiners a month on Keka, including documentation and BGV",
        ]),
        job("HR Trainee", "Deccan Retail Pvt Ltd", "Hyderabad", "Jun 2022", "Feb 2023", [
          "Screened 60+ CVs a day for store staff hiring and scheduled walk-in drives",
          "Maintained attendance and leave records for 300 employees",
        ]),
      ],
      education: [edu("MBA, Human Resource Management", "Osmania University, Hyderabad", "2020", "2022", "CGPA 7.8")],
      projects: [],
      skills: "Talent acquisition, Sourcing, Screening, Naukri Resdex, LinkedIn Recruiter, Onboarding, Keka HRMS, Background verification, HR MIS, Employee engagement",
      certifications: "",
      languages: "English, Hindi, Urdu, Telugu",
    },
    summaryTip: "Say which side of HR you work in (talent acquisition, generalist, payroll), the size of the organisation and one hiring or process number.",
    bullets: [
      { weak: "Handled end-to-end recruitment.", strong: "Closed 140+ hires in 2024 across tech and support roles, from sourcing to offer." },
      { weak: "Coordinated interviews.", strong: "Cut average time-to-hire from 38 to 26 days by setting interview slots with panels in advance." },
      { weak: "Managed employee referrals.", strong: "Built a referral programme that now brings in 22% of hires at no agency cost." },
    ],
    skills: ["Talent acquisition", "End-to-end recruitment", "Sourcing", "Naukri Resdex", "LinkedIn Recruiter", "Onboarding", "HRMS", "Payroll", "Employee engagement", "HR MIS", "Labour law compliance", "Exit interviews"],
    tips: [
      "Give hiring volume and the type of roles: '140+ hires across tech and support' beats 'handled recruitment'.",
      "Time-to-hire, offer-join ratio and attrition are the numbers HR heads care about.",
      "List the HRMS and job portals you use (Keka, Darwinbox, Zoho People, Naukri Resdex).",
      "For HR generalist roles, cover payroll, compliance (PF, ESI) and engagement, not only hiring.",
    ],
    faqs: [
      { q: "Should an HR resume mention labour laws?", a: "Yes, for generalist and compliance roles. Name what you've actually handled, like PF, ESI, gratuity or POSH committee work." },
      { q: "I'm an MBA HR fresher. What should I highlight?", a: "Your summer internship results, any live projects, and HR tools you've used. Add a short summary that names the HR area you want to start in." },
    ],
  },
  {
    slug: "digital-marketing-executive",
    role: "Digital Marketing Executive",
    level: "1–3 years' experience",
    template: "basel",
    intro: "Digital marketing is measured in numbers, so your resume should be too: spend, ROAS, CPL, followers, traffic, conversions. Show the channels you run and what each one returned.",
    resume: {
      name: "Rohit Mehta", title: "Digital Marketing Executive", email: "rohit.mehta@example.com", phone: "+91 99200 33445", location: "Mumbai, Maharashtra",
      links: "linkedin.com/in/rohit-mehta-marketing · rohitmehta.example.com",
      summary: "Performance marketer with 2 years running Meta and Google Ads for D2C brands. Managed ₹8 lakh monthly ad spend at 3.4x ROAS and grew organic Instagram reach 5x for a skincare brand. Hands-on with GA4, Shopify and Canva.",
      experience: [
        job("Digital Marketing Executive", "GrowthLane Digital (agency)", "Mumbai", "Jun 2023", "Present", [
          "Manage ₹8 lakh monthly Meta and Google Ads spend for 4 D2C brands at a blended 3.4x ROAS",
          "Cut cost per lead for an ed-tech client from ₹310 to ₹185 by rebuilding audiences and landing pages",
          "Grew a skincare brand's Instagram reach 5x in 6 months with a Reels-first content calendar",
          "Set up GA4 and Meta Pixel events for 6 Shopify stores so every campaign is tracked to purchase",
        ]),
        job("Social Media Intern", "Chai Point Café (franchise)", "Mumbai", "Jan 2023", "May 2023", [
          "Ran Instagram and Zomato promotions for 3 outlets; weekday footfall up about 15%",
        ]),
      ],
      education: [edu("B.M.S. (Marketing)", "Narsee Monjee College of Commerce and Economics, Mumbai", "2020", "2023", "CGPA 7.6")],
      projects: [],
      skills: "Meta Ads, Google Ads, Performance marketing, GA4, SEO, Content calendar, Instagram Reels, Shopify, Canva, Excel, A/B testing",
      certifications: "Google Ads Search Certification\nMeta Certified Digital Marketing Associate",
      languages: "English, Hindi, Gujarati",
    },
    summaryTip: "Name the channels you own, the spend or audience size you handle and your best return (ROAS, CPL, growth).",
    bullets: [
      { weak: "Handled social media accounts of clients.", strong: "Grew a skincare brand's Instagram reach 5x in 6 months with a Reels-first content calendar." },
      { weak: "Ran Facebook and Google ads.", strong: "Manage ₹8 lakh monthly Meta and Google Ads spend for 4 D2C brands at a blended 3.4x ROAS." },
      { weak: "Worked on lead generation campaigns.", strong: "Cut cost per lead from ₹310 to ₹185 by rebuilding audiences and landing pages." },
    ],
    skills: ["Meta Ads", "Google Ads", "Performance marketing", "SEO", "SEM", "GA4", "Social media marketing", "Content marketing", "Email marketing", "Shopify", "Canva", "A/B testing"],
    tips: [
      "Add a portfolio link with 2–3 campaign case studies (before, what you did, after).",
      "Use the metrics the hiring manager tracks: ROAS, CPL, CPA, CTR, reach, organic traffic.",
      "Name certifications from Google and Meta. They are quick filters for agency hiring.",
      "Freshers: a brand page you grew yourself, even a small one, is real proof. Give the numbers.",
    ],
    faqs: [
      { q: "Can I share client results on my resume?", a: "Yes, as long as you don't reveal confidential data. You can describe the client by industry ('a D2C skincare brand') and keep the numbers." },
      { q: "SEO or ads: which should I highlight?", a: "Whatever the job post leads with. Keep both on the resume, but reorder the bullets so the matching channel comes first." },
    ],
  },
  {
    slug: "teacher",
    role: "Teacher",
    level: "3–6 years' experience",
    template: "oxford",
    intro: "Schools look for subject depth, board experience (CBSE, ICSE, state, IB) and evidence that your students do well. Results, initiatives and parent or student outcomes make a teacher resume stand out.",
    resume: {
      name: "Meenakshi Rao", title: "Mathematics Teacher (TGT)", email: "meenakshi.rao@example.com", phone: "+91 97400 55667", location: "Mysuru, Karnataka",
      links: "",
      summary: "CBSE Mathematics teacher with 5 years teaching Classes 6–10. My Class 10 batches have averaged 84% in board exams, up from 76% before I took over. B.Ed and CTET qualified, comfortable with smart-class and Google Classroom teaching.",
      experience: [
        job("Mathematics Teacher (TGT)", "Sunrise Public School (CBSE)", "Mysuru", "Jun 2021", "Present", [
          "Teach Mathematics to 5 sections of Classes 8–10, about 180 students",
          "Raised the Class 10 board average from 76% to 84% over 3 years with weekly practice tests and remedial groups",
          "Started a Maths Olympiad club; 11 students qualified for the second round in 2024",
          "Class teacher for Class 9; run parent-teacher meetings and track attendance and progress",
        ]),
        job("Mathematics Teacher", "Vidya Vikas Vidyalaya (State Board)", "Mysuru", "Jun 2019", "May 2021", [
          "Taught Classes 6–8; moved lessons online on Google Classroom during 2020–21",
        ]),
      ],
      education: [
        edu("B.Ed", "Regional Institute of Education, Mysuru", "2017", "2019", "First class"),
        edu("B.Sc. (Mathematics, Physics, Computer Science)", "University of Mysore", "2014", "2017", "78%"),
      ],
      projects: [],
      skills: "CBSE curriculum, Lesson planning, Classroom management, Remedial teaching, Assessment design, Google Classroom, Smart-class tools, Parent communication",
      certifications: "CTET (Paper II), 2019\nCBSE Capacity Building Programme: Competency-based assessment",
      languages: "English, Kannada, Hindi, Telugu",
      declaration: DECLARATION,
    },
    summaryTip: "Mention subject, board, classes taught, qualification (B.Ed, CTET) and one student-results number.",
    bullets: [
      { weak: "Taught Maths to Class 10.", strong: "Raised the Class 10 board average from 76% to 84% over 3 years with weekly tests and remedial groups." },
      { weak: "Conducted extra activities.", strong: "Started a Maths Olympiad club; 11 students qualified for the second round in 2024." },
      { weak: "Handled online classes.", strong: "Moved all lessons to Google Classroom in 2020–21 with weekly graded assignments." },
    ],
    skills: ["Lesson planning", "Classroom management", "CBSE curriculum", "ICSE curriculum", "Assessment design", "Remedial teaching", "Google Classroom", "Smart-class tools", "Parent communication", "Activity-based learning"],
    tips: [
      "Put B.Ed, CTET or state TET near the top. Many schools filter on it.",
      "Name the board, subjects and classes: 'CBSE Maths, Classes 8–10'.",
      "Board results, pass percentages and competition results are your strongest evidence.",
      "A declaration and a photo are commonly expected for Indian school applications; use a photo template if the school asks for one.",
    ],
    faqs: [
      { q: "Should I add a photo to a teacher resume?", a: "Many Indian schools still ask for one. If the job post or school asks, use a template with a photo; otherwise it's optional." },
      { q: "What's the difference between TGT and PGT?", a: "TGT (Trained Graduate Teacher) usually teaches Classes 6–10 and needs a B.Ed and graduation. PGT (Post Graduate Teacher) teaches Classes 11–12 and needs a master's in the subject plus B.Ed." },
    ],
  },
  {
    slug: "mechanical-engineer",
    role: "Mechanical Engineer",
    level: "2–5 years' experience",
    template: "graphite",
    intro: "Plant and design managers look for the processes you've improved, measured in output, rejection rate, downtime or cost, plus the CAD tools and quality systems you know.",
    resume: {
      name: "Karthik Reddy", title: "Mechanical Engineer (Production)", email: "karthik.reddy@example.com", phone: "+91 91000 88990", location: "Pune, Maharashtra",
      links: "linkedin.com/in/karthik-reddy-mech",
      summary: "Production engineer with 4 years in automotive component manufacturing. Cut rejection rate on a machining line from 3.8% to 1.2% and raised OEE by 11 points through Kaizen and preventive maintenance. Six Sigma Green Belt, skilled in AutoCAD and SolidWorks.",
      experience: [
        job("Production Engineer", "Bharat Precision Castings Ltd", "Chakan, Pune", "Jul 2022", "Present", [
          "Run a CNC machining line of 14 machines and 40 operators across 3 shifts",
          "Cut rejection rate from 3.8% to 1.2% using root-cause analysis (Why-Why, fishbone) and poka-yoke fixtures",
          "Raised line OEE from 64% to 75% with a preventive-maintenance plan and faster changeovers (SMED)",
          "Led 9 Kaizens in 2024 saving about ₹22 lakh a year",
        ]),
        job("Graduate Engineer Trainee", "Shree Auto Parts Pvt Ltd", "Pune", "Jul 2021", "Jun 2022", [
          "Prepared PPAP documents and control plans for 6 new parts",
          "Designed a welding fixture in SolidWorks that cut cycle time by 18%",
        ]),
      ],
      education: [edu("B.E., Mechanical Engineering", "Vishwakarma Institute of Technology, Pune", "2017", "2021", "CGPA 7.9")],
      projects: [],
      skills: "Production planning, CNC machining, Lean manufacturing, Kaizen, 5S, SMED, Root-cause analysis, PPAP, AutoCAD, SolidWorks, IATF 16949, SAP PP",
      certifications: "Six Sigma Green Belt (KPMG)\nInternal Auditor, IATF 16949",
      languages: "English, Hindi, Telugu, Marathi",
      declaration: DECLARATION,
    },
    summaryTip: "Say production, design, maintenance or quality; your industry; and one measurable improvement.",
    bullets: [
      { weak: "Responsible for quality on the line.", strong: "Cut rejection rate from 3.8% to 1.2% using root-cause analysis and poka-yoke fixtures." },
      { weak: "Worked on Kaizen activities.", strong: "Led 9 Kaizens in 2024 saving about ₹22 lakh a year." },
      { weak: "Designed fixtures.", strong: "Designed a welding fixture in SolidWorks that cut cycle time by 18%." },
    ],
    skills: ["AutoCAD", "SolidWorks", "CATIA", "Production planning", "Lean manufacturing", "Six Sigma", "Kaizen", "5S", "Root-cause analysis", "PPAP", "APQP", "Preventive maintenance", "SAP PP"],
    tips: [
      "Use plant metrics: OEE, rejection or PPM, downtime, cycle time, cost saved.",
      "Name your quality systems and tools: IATF 16949, ISO 9001, PPAP, FMEA, Six Sigma.",
      "Give the setup you run (machines, people, shifts). It tells the manager your level instantly.",
      "Design roles: list CAD and simulation tools and link a portfolio of drawings or models.",
    ],
    faqs: [
      { q: "Should I include my final-year project?", a: "Only in the first 2 years after graduating, or if it's directly related to the job. After that, your plant results matter more." },
      { q: "Is Six Sigma worth listing?", a: "Yes. Green Belt or Black Belt is a common filter for production and quality roles, especially in automotive." },
    ],
  },
  {
    slug: "customer-support",
    role: "Customer Support Executive",
    level: "1–3 years' experience",
    template: "compact",
    intro: "Support managers hire on numbers you already track: CSAT, first-response time, resolution time and tickets handled. Add the languages you support and the tools you use.",
    resume: {
      name: "Divya Pillai", title: "Customer Support Executive", email: "divya.pillai@example.com", phone: "+91 95670 12345", location: "Kochi, Kerala",
      links: "linkedin.com/in/divya-pillai-support",
      summary: "Customer support executive with 2 years on chat, email and voice for an e-commerce marketplace. Handle 70+ tickets a day at 94% CSAT and trained 8 new joiners. Fluent in English, Malayalam, Hindi and Tamil; skilled in Freshdesk and Zendesk.",
      experience: [
        job("Customer Support Executive", "ShopSwift Marketplace", "Kochi", "Aug 2023", "Present", [
          "Resolve 70+ chat and email tickets a day on Freshdesk at 94% CSAT, against a team target of 90%",
          "Brought my average first-response time down to under 2 minutes on chat",
          "Wrote 15 help-centre articles that reduced repeat 'where is my order' tickets by about 20%",
          "Trained 8 new joiners on refund and escalation processes",
        ]),
        job("Customer Care Associate (Voice)", "TeleServe BPO", "Kochi", "Jun 2022", "Jul 2023", [
          "Handled 90+ inbound calls a day for a telecom client; Employee of the Month twice",
        ]),
      ],
      education: [edu("B.Com", "St. Teresa's College, Kochi", "2019", "2022", "71%")],
      projects: [],
      skills: "Customer service, Chat and email support, Voice support, Freshdesk, Zendesk, Escalation handling, CRM, Typing 45 WPM, MS Excel",
      certifications: "",
      languages: "English, Malayalam, Hindi, Tamil",
      declaration: DECLARATION,
    },
    summaryTip: "Name the channels (voice, chat, email), your volume and CSAT, and the languages you support.",
    bullets: [
      { weak: "Answered customer queries.", strong: "Resolve 70+ chat and email tickets a day on Freshdesk at 94% CSAT, against a target of 90%." },
      { weak: "Helped improve the FAQ.", strong: "Wrote 15 help-centre articles that reduced repeat order-status tickets by about 20%." },
      { weak: "Handled inbound calls.", strong: "Handled 90+ inbound calls a day for a telecom client; Employee of the Month twice." },
    ],
    skills: ["Customer service", "Voice support", "Chat support", "Email support", "CSAT", "Freshdesk", "Zendesk", "Salesforce Service Cloud", "Escalation handling", "Complaint resolution", "Typing speed", "CRM"],
    tips: [
      "Put CSAT, tickets or calls per day, and response or resolution time in your first bullets.",
      "List every language you can support fluently. It is a direct hiring criterion for most support teams.",
      "Mention the shift type you can work (rotational, night) if the job post asks.",
      "Awards like Employee of the Month are worth listing in support roles.",
    ],
    faqs: [
      { q: "Should I mention typing speed?", a: "Yes, for chat and email roles. Give it as a number, like 45 WPM." },
      { q: "How do I move from BPO voice to a non-voice or SaaS support role?", a: "Highlight written skills: chat or email work, help articles you wrote, tools like Zendesk or Freshdesk, and quality scores." },
    ],
  },
  {
    slug: "business-analyst",
    role: "Business Analyst",
    level: "2–5 years' experience",
    template: "consultant",
    intro: "A business analyst sits between the business and the tech team, so the resume should show both: requirements you gathered, decisions your analysis shaped and features that shipped because of your work.",
    resume: {
      name: "Neha Gupta", title: "Business Analyst", email: "neha.gupta@example.com", phone: "+91 98200 44556", location: "Noida, Uttar Pradesh",
      links: "linkedin.com/in/neha-gupta-ba",
      summary: "Business analyst with 4 years in insurance and e-commerce products. Wrote requirements for a claims workflow that cut settlement time from 12 to 7 days, and run sprint backlogs for a team of 9. Strong in SQL, Jira, process mapping and stakeholder workshops.",
      experience: [
        job("Business Analyst", "SecureLife Insurance (Digital)", "Noida", "Feb 2023", "Present", [
          "Wrote BRDs and user stories for a digital claims workflow that cut settlement time from 12 to 7 days",
          "Run backlog grooming and sprint planning in Jira for a team of 9 engineers",
          "Mapped 14 as-is and to-be processes with operations heads, removing 3 manual approval steps",
          "Built SQL and Power BI reports that the claims head reviews every Monday",
        ]),
        job("Associate Business Analyst", "Cartwheel Commerce", "Gurugram", "Jul 2021", "Jan 2023", [
          "Analysed checkout drop-offs and proposed a one-page checkout that lifted conversion by 6%",
          "Ran UAT for 12 releases with business users and logged 150+ defects",
        ]),
      ],
      education: [
        edu("MBA, Operations and Analytics", "Institute of Management Technology, Ghaziabad", "2019", "2021", "CGPA 3.4/4"),
        edu("B.Tech, Information Technology", "Amity University, Noida", "2015", "2019", "CGPA 8.0"),
      ],
      projects: [],
      skills: "Requirements gathering, BRD, FRD, User stories, Process mapping, BPMN, UAT, Agile, Scrum, Jira, Confluence, SQL, Power BI, Stakeholder management",
      certifications: "IIBA ECBA\nCertified Scrum Product Owner (CSPO)",
      languages: "English, Hindi",
    },
    summaryTip: "Say your domain, the kind of products you analyse and one outcome your requirements or analysis delivered.",
    bullets: [
      { weak: "Gathered requirements from stakeholders.", strong: "Wrote BRDs and user stories for a digital claims workflow that cut settlement time from 12 to 7 days." },
      { weak: "Did UAT.", strong: "Ran UAT for 12 releases with business users and logged 150+ defects before go-live." },
      { weak: "Analysed checkout data.", strong: "Analysed checkout drop-offs and proposed a one-page checkout that lifted conversion by 6%." },
    ],
    skills: ["Requirements gathering", "BRD", "FRD", "User stories", "Process mapping", "BPMN", "UAT", "Agile", "Scrum", "Jira", "Confluence", "SQL", "Power BI", "Stakeholder management", "Gap analysis"],
    tips: [
      "Show outcomes of features you specified, not just the documents: time saved, conversion, errors cut.",
      "Name your domain (BFSI, insurance, e-commerce, healthcare). BA roles often require domain knowledge.",
      "List both documentation (BRD, FRD, user stories) and tools (Jira, Confluence, SQL, Visio).",
      "IIBA (ECBA, CCBA) and Scrum certifications are useful filters; put them in their own section.",
    ],
    faqs: [
      { q: "Is SQL necessary for a business analyst?", a: "It's increasingly expected. Even basic SQL lets you check data yourself instead of waiting on engineers, and many job posts list it." },
      { q: "BA or product analyst: which title should I use?", a: "Use the title the job post uses if it honestly fits your work. Keep your real title on the job entry, and match the target in your summary." },
    ],
  },
  {
    slug: "staff-nurse",
    role: "Staff Nurse",
    level: "2–5 years' experience",
    template: "classic",
    intro: "Hospitals hire nurses on registration, the units you've worked in, the patient load you handle and the procedures you're trained in. Keep it clear and factual, with certifications easy to spot.",
    resume: {
      name: "Anitha Joseph", title: "Staff Nurse (ICU)", email: "anitha.joseph@example.com", phone: "+91 94470 66778", location: "Thiruvananthapuram, Kerala",
      links: "",
      summary: "Registered staff nurse with 4 years in a 30-bed medical ICU at a 500-bed multi-speciality hospital. Manage 2–3 critical patients per shift, including ventilated patients. BLS and ACLS certified, Kerala Nursing Council registered.",
      experience: [
        job("Staff Nurse – Medical ICU", "Ananthapuri Multi-Speciality Hospital", "Thiruvananthapuram", "Mar 2022", "Present", [
          "Care for 2–3 critical patients per shift in a 30-bed medical ICU, including ventilated and post-operative cases",
          "Monitor vitals, manage ventilators, central lines and infusion pumps, and assist in emergency procedures",
          "Part of the code-blue team; responded to 40+ codes in 2024",
          "Trained 6 new nurses on ICU documentation and infection-control protocols; unit has had zero CLABSI cases for 10 months",
        ]),
        job("Staff Nurse – General Ward", "Lourdes Mission Hospital", "Kollam", "Feb 2021", "Feb 2022", [
          "Cared for 8–10 patients per shift in a 40-bed general medicine ward",
        ]),
      ],
      education: [edu("B.Sc. Nursing", "Government College of Nursing, Thiruvananthapuram", "2016", "2020", "First class")],
      projects: [],
      skills: "Critical care, Ventilator management, Patient assessment, IV cannulation, Medication administration, Infection control, Wound care, Electronic medical records, Patient and family education",
      certifications: "Kerala Nursing and Midwives Council registration (active)\nBLS and ACLS, American Heart Association, valid to 2026",
      languages: "English, Malayalam, Hindi, Tamil",
      personal: "Date of birth: 14 May 1998\nPassport: Available",
      declaration: DECLARATION,
    },
    summaryTip: "Give your registration, the unit you work in, the hospital size and your key certifications.",
    bullets: [
      { weak: "Took care of ICU patients.", strong: "Care for 2–3 critical patients per shift in a 30-bed medical ICU, including ventilated cases." },
      { weak: "Part of emergency team.", strong: "Part of the code-blue team; responded to 40+ codes in 2024." },
      { weak: "Trained juniors.", strong: "Trained 6 new nurses on ICU documentation and infection control; zero CLABSI cases for 10 months." },
    ],
    skills: ["Critical care", "Patient assessment", "Ventilator management", "IV cannulation", "Medication administration", "Infection control", "Wound care", "BLS", "ACLS", "EMR documentation", "Patient education"],
    tips: [
      "Put your nursing council registration and BLS/ACLS in a clearly labelled certifications section.",
      "Name the unit (ICU, NICU, OT, emergency, ward), bed count and your patient ratio.",
      "For Gulf or overseas applications, add passport status and any licensing exam (DHA, HAAD, Prometric) you've passed.",
      "Hospital recruiters still expect a declaration; a photo is often requested for overseas roles.",
    ],
    faqs: [
      { q: "Should I add personal details for nursing jobs abroad?", a: "Gulf hospitals and agencies often ask for date of birth, passport details and a photo. Add only what the application asks for." },
      { q: "How long should a nurse's resume be?", a: "One page for under 5 years of experience, two pages at most with long experience across several units." },
    ],
  },
];

export const getExample = (slug: string) => EXAMPLES.find((e) => e.slug === slug);
