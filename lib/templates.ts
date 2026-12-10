/**
 * Resume templates = a layout (structure) x a type pairing x an accent colour.
 * Every layout keeps a single reading order in the HTML, so ATS software reads
 * name → contact → sections top to bottom, whatever the visual design.
 */

export type Layout =
  | "classic" | "modern" | "compact" | "executive" | "elegant" | "bold" | "gutter"
  | "swiss" | "monogram" | "timeline" | "tint" | "headline" | "label"
  // Photo layouts
  | "sidebar" | "panel" | "profile" | "banner" | "portrait" | "halo" | "arc"
  // Hand-built structures
  | "duo" | "card" | "angle" | "highlights" | "datum" | "boxed" | "strip" | "formal";

/** Layouts with a side column: contact, skills and certifications sit beside the main story. */
export const SIDE_LAYOUTS: Layout[] = ["sidebar", "panel", "profile", "duo", "strip"];

export type FontSet =
  | "inter" | "plex" | "manrope" | "dmsans" | "general" | "source" | "garamond"
  | "lora" | "baskerville" | "spectral" | "plexserif";

export type Category = "Photo" | "Simple" | "Modern" | "Executive" | "Editorial" | "Compact";

export type TemplateDef = {
  id: string;
  name: string;
  layout: Layout;
  font: FontSet;
  accent: string;
  /** Header band colours for the executive layout. */
  band?: string;
  bandHi?: string;
  premium: boolean;
  /** Shows the candidate's photo (initials if none is added). */
  photo?: boolean;
  category: Category;
  bestFor: string;
  blurb: string;
  /** Extra sample content for the gallery thumbnail (e.g. personal details on a formal CV). */
  sample?: Record<string, string>;
};

export type TemplateId = string;

const t = (
  id: string, name: string, layout: Layout, font: FontSet, accent: string, premium: boolean,
  category: Category, bestFor: string, blurb: string, band?: [string, string],
): TemplateDef => ({ id, name, layout, font, accent, premium, category, bestFor, blurb, band: band?.[0], bandHi: band?.[1] });

/** Photo templates: creative designs that show a headshot. */
const p = (
  id: string, name: string, layout: Layout, font: FontSet, accent: string, premium: boolean,
  bestFor: string, blurb: string, band?: [string, string],
): TemplateDef => ({ ...t(id, name, layout, font, accent, premium, "Photo", bestFor, blurb, band), photo: true });

export const TEMPLATES: TemplateDef[] = [
  // Free
  t("classic", "Classic", "classic", "source", "#1c1d1f", false, "Simple", "Any role, campus placements", "Centred serif name, clean rules. The safe, respected default."),
  t("modern", "Modern", "modern", "inter", "#1f7a63", false, "Modern", "Tech, analytics, startups", "Accent rail beside your name, quiet section lines."),
  t("compact", "Compact", "compact", "inter", "#2b4a6f", false, "Compact", "Experienced profiles", "Contact details on the right, so more fits on one page."),
  t("cobalt", "Cobalt", "modern", "inter", "#2348e0", false, "Modern", "Engineering, product, IT services", "Crisp sans-serif with a confident blue accent."),
  t("oxford", "Oxford", "classic", "garamond", "#1c1d1f", false, "Simple", "Law, finance, academia", "Old-style Garamond with the poise of a printed CV."),
  t("graphite", "Graphite", "compact", "plex", "#1c1d1f", false, "Compact", "Engineers, analysts", "IBM Plex in monochrome. Dense, technical, tidy."),
  t("consultant", "Consultant", "gutter", "source", "#16325c", false, "Executive", "Consulting, MBA, strategy", "Section names in the margin, the way consulting CVs read."),
  t("basel", "Basel", "swiss", "manrope", "#1c1d1f", false, "Modern", "Design-minded roles, startups", "Swiss-style grid with a big name and strict alignment."),
  t("signet", "Signet", "monogram", "dmsans", "#0f766e", false, "Modern", "Freshers, early career", "Your initials as a quiet mark, friendly and modern."),
  t("milestone", "Milestone", "timeline", "inter", "#2348e0", false, "Modern", "Career growth stories", "A subtle timeline that shows how you've progressed."),
  t("spotlight", "Spotlight", "headline", "general", "#0f766e", false, "Modern", "Freshers, career switchers", "Your summary up front as a statement, made for the 6-second scan."),

  // Premium
  t("executive", "Executive", "executive", "baskerville", "#8a6a1f", true, "Executive", "Managers, senior roles", "Ink header band with gold detailing.", ["#13201c", "#d4b06a"]),
  t("sterling", "Sterling", "executive", "plexserif", "#16325c", true, "Executive", "Banking, finance leadership", "Navy band, serif name, measured and senior.", ["#16325c", "#c9d6ea"]),
  t("boardroom", "Boardroom", "executive", "source", "#1c1d1f", true, "Executive", "CXO, directors, heads of function", "Charcoal band, warm gold title. Quietly expensive.", ["#1c1d1f", "#d4b06a"]),
  t("midnight", "Midnight", "executive", "inter", "#1d4fbf", true, "Executive", "Tech leads, engineering managers", "Deep blue band with a bright, modern title.", ["#0b1f3a", "#9db8ff"]),
  t("elegant", "Elegant", "elegant", "garamond", "#6b4f2a", true, "Editorial", "Marketing, design, consulting", "Editorial serif with generous spacing."),
  t("atelier", "Atelier", "elegant", "lora", "#8a2433", true, "Editorial", "Brand, content, communications", "Lora serif with a deep wine accent."),
  t("folio", "Folio", "elegant", "spectral", "#2f5d3a", true, "Editorial", "Writers, researchers, policy", "Book-like Spectral type, forest green details."),
  t("verse", "Verse", "elegant", "garamond", "#16325c", true, "Editorial", "Academia, publishing, law", "Classic Garamond, navy small caps."),
  t("bold", "Bold", "bold", "manrope", "#0e7c66", true, "Modern", "Sales, product, leadership", "Big name, full-height accent rail, high contrast."),
  t("impact", "Impact", "bold", "inter", "#2348e0", true, "Modern", "Growth, business development", "Cobalt rail and heavy headings that get noticed."),
  t("ember", "Ember", "bold", "manrope", "#a4472b", true, "Modern", "Marketing, creative strategy", "Warm rust rail with confident type."),
  t("signal", "Signal", "bold", "dmsans", "#1c1d1f", true, "Modern", "Product, operations", "Black rail, white space, no noise."),
  t("ivy", "Ivy", "classic", "baskerville", "#16325c", true, "Simple", "Finance, government, PSU roles", "Baskerville name with navy rules. Formal and trusted."),
  t("linen", "Linen", "classic", "spectral", "#3a4a5c", true, "Simple", "HR, education, healthcare", "Soft slate tones and a gentle serif."),
  t("harbor", "Harbor", "modern", "plex", "#1d6fb8", true, "Modern", "Cloud, DevOps, data engineering", "IBM Plex with a sky-blue rail. Engineered feel."),
  t("sage", "Sage", "modern", "dmsans", "#2f5d3a", true, "Modern", "Sustainability, ops, supply chain", "Calm green accent with rounded, friendly type."),
  t("ledger", "Ledger", "compact", "source", "#16325c", true, "Compact", "Accounts, CA, audit", "Serif and dense, like a well-kept ledger."),
  t("brief", "Brief", "compact", "manrope", "#0f766e", true, "Compact", "Senior ICs with long histories", "Fits a decade on one page without feeling crowded."),
  t("meridian", "Meridian", "gutter", "plexserif", "#0f766e", true, "Executive", "Healthcare, pharma, research", "Margin labels with teal hairlines."),
  t("atlas", "Atlas", "gutter", "inter", "#3a4a5c", true, "Executive", "Program and project managers", "Slate margin labels on a clean sans grid."),
  t("zurich", "Zurich", "swiss", "inter", "#c0262d", true, "Modern", "Design, architecture, media", "Swiss red accent with an oversized name."),
  t("grid", "Grid", "swiss", "general", "#2348e0", true, "Modern", "Product design, UX, frontend", "General Sans on a strict typographic grid."),
  t("initial", "Initial", "monogram", "manrope", "#2348e0", true, "Modern", "Startups, consulting", "Cobalt monogram and a crisp top bar."),
  t("crest", "Crest", "monogram", "baskerville", "#8a2433", true, "Executive", "Law, hospitality, luxury retail", "Serif monogram in wine. Heritage without fuss."),
  t("path", "Path", "timeline", "plex", "#5b2a6e", true, "Modern", "Career switchers", "A plum timeline that makes your growth obvious."),
  t("chronicle", "Chronicle", "timeline", "source", "#8a6a1f", true, "Editorial", "Senior professionals", "Serif timeline with warm ochre markers."),
  t("mist", "Mist", "tint", "inter", "#1d6fb8", true, "Modern", "IT, analytics, consulting", "Soft blue header panel, clean body."),
  t("fern", "Fern", "tint", "dmsans", "#1f7a63", true, "Modern", "Freshers, internships", "Light green header that feels fresh, not loud."),
  t("sandstone", "Sandstone", "tint", "lora", "#a4472b", true, "Editorial", "Hospitality, retail, travel", "Warm terracotta panel with a serif name."),
  t("pitch", "Pitch", "headline", "manrope", "#2348e0", true, "Modern", "Sales, founders' office, BD", "Leads with your strongest pitch in large type."),
  t("statement", "Statement", "headline", "source", "#16325c", true, "Executive", "Leadership, senior management", "A serif profile statement that frames everything below."),
  t("marker", "Marker", "label", "inter", "#16325c", true, "Modern", "Operations, analytics", "Section names as solid labels. Very easy to scan."),
  t("studio", "Studio", "label", "dmsans", "#5b2a6e", true, "Modern", "Marketing, design, content", "Plum labels with friendly geometric type."),
  // Photo: free
  p("nova", "Nova", "sidebar", "dmsans", "#0f766e", false, "Freshers, sales, customer roles", "Deep teal sidebar with your photo, contact and skills.", ["#0f3d3a", "#8fd8c8"]),
  p("aura", "Aura", "banner", "inter", "#2348e0", false, "IT services, operations, Gulf jobs", "Blue header band with a round photo beside your name.", ["#1b3a8f", "#b9cbff"]),
  p("halo", "Halo", "halo", "manrope", "#2348e0", false, "Freshers, internships, campus drives", "Centred photo with a soft halo. Friendly and confident."),

  // Photo: premium
  p("slate", "Slate", "sidebar", "inter", "#2563eb", true, "Tech, product, analytics", "Charcoal sidebar, sky-blue details, sharp sans type.", ["#1e293b", "#93c5fd"]),
  p("plum", "Plum", "sidebar", "dmsans", "#7b3f8f", true, "Marketing, HR, content", "Rich plum sidebar with a lilac photo ring.", ["#33173f", "#e3b8f0"]),
  p("terra", "Terra", "sidebar", "lora", "#a4472b", true, "Hospitality, retail, travel", "Warm terracotta sidebar with a serif name.", ["#4a2418", "#f0c29b"]),
  p("regent", "Regent", "sidebar", "plexserif", "#16325c", true, "Banking, management, senior roles", "Navy sidebar with gold accents. Polished and senior.", ["#13254a", "#d4b06a"]),
  p("blush", "Blush", "panel", "dmsans", "#b4536a", true, "Design, fashion, communications", "Soft rose side panel and a rounded portrait."),
  p("mint", "Mint", "panel", "manrope", "#1f7a63", true, "Healthcare, education, NGOs", "Fresh mint panel that keeps skills easy to find."),
  p("sky", "Sky", "panel", "inter", "#1d6fb8", true, "IT, support, operations", "Light blue panel, clean grid, calm and clear."),
  p("vista", "Vista", "banner", "general", "#2348e0", true, "Startups, sales, business development", "Midnight header with a bold display name.", ["#0b1f3a", "#9db8ff"]),
  p("coral", "Coral", "banner", "manrope", "#c2410c", true, "Marketing, events, aviation", "Warm coral header that's hard to miss.", ["#9a3412", "#fed7aa"]),
  p("vogue", "Vogue", "portrait", "garamond", "#1c1d1f", true, "Fashion, luxury, media", "Magazine-style portrait beside an oversized serif name."),
  p("gallery", "Gallery", "portrait", "lora", "#8a2433", true, "Architecture, interiors, arts", "Tall portrait and wine accents, like an exhibition card."),
  p("frame", "Frame", "portrait", "inter", "#2348e0", true, "Product design, UX, creative tech", "Crisp portrait frame with a cobalt underline."),
  p("lumen", "Lumen", "halo", "lora", "#8a6a1f", true, "Teaching, counselling, wellness", "Warm serif and a golden halo around your photo."),
  p("wave", "Wave", "arc", "inter", "#2348e0", true, "Freshers, startups, tech sales", "A sweeping blue header with your photo on the curve."),
  p("dune", "Dune", "arc", "dmsans", "#a4472b", true, "Hospitality, travel, customer success", "Sunset-orange curve and friendly type."),
  p("aurora", "Aurora", "arc", "manrope", "#5b2a6e", true, "Marketing, media, brand roles", "Deep violet curve with a confident name."),
  p("focus", "Focus", "profile", "plex", "#0f766e", true, "Engineering, data, research", "Photo and skills in a right-hand column, story on the left."),
  p("kite", "Kite", "profile", "general", "#c0262d", true, "Creative, media, founders' office", "Red top bar and a bold display name, photo on the right."),
  // Hand-built structures
  t("duo", "Duo", "duo", "inter", "#2348e0", false, "Modern", "Analysts, engineers, consultants", "Full-width header, then your story beside a skills column."),
  t("tandem", "Tandem", "duo", "source", "#16325c", true, "Executive", "Managers, finance, operations", "Serif name over two calm columns with a hairline divide."),
  t("proof", "Proof", "highlights", "inter", "#0f766e", false, "Modern", "Anyone with numbers to show", "Your three best results lifted to the top, where recruiters look first."),
  t("results", "Results", "highlights", "plexserif", "#16325c", true, "Executive", "Sales, growth, leadership", "Highlight cards in navy and a serif name. Results first, always."),
  t("chrono", "Chrono", "datum", "plex", "#1c1d1f", false, "Simple", "Steady career progressions", "Dates in their own column, so your timeline reads at a glance."),
  t("tempo", "Tempo", "datum", "lora", "#8a2433", true, "Editorial", "Marketing, communications, design", "Wine-red dates beside a warm serif story."),
  t("campus", "Campus", "boxed", "inter", "#16325c", false, "Simple", "Campus placements, PSU and government roles", "Shaded section bars and a boxed name. The format placement cells know."),
  t("heritage", "Heritage", "boxed", "source", "#1c1d1f", true, "Simple", "Law, banking, academia", "A traditional CV with serif type and crisp section bars."),
  t("canvas", "Canvas", "card", "dmsans", "#2348e0", true, "Modern", "Product, startups, design", "Sections as soft cards on a pale page. Modern and calm."),
  t("pebble", "Pebble", "card", "manrope", "#0f766e", true, "Modern", "Healthcare, education, ops", "Rounded cards with teal headings, friendly and clear."),
  t("apex", "Apex", "angle", "inter", "#2348e0", true, "Modern", "Tech sales, consulting, BD", "An angled colour header with a confident cut."),
  t("summit", "Summit", "angle", "manrope", "#8a2433", true, "Executive", "Senior sales, brand leadership", "Deep wine angled header. Bold without shouting."),
  t("horizon", "Horizon", "strip", "general", "#2348e0", true, "Modern", "Product, design, marketing", "Skills, education and languages in a strip under your name."),
  t("meadow", "Meadow", "strip", "dmsans", "#1f7a63", true, "Modern", "Freshers, NGOs, sustainability", "A soft green strip that keeps the essentials up top."),
  { ...t("formal", "Formal", "formal", "source", "#16325c", false, "Photo", "Gulf jobs, government, hospitality", "Passport-style photo, personal details and a declaration, done right."), photo: true, sample: { personal: "Date of birth: 14 March 2001\nNationality: Indian\nPassport: Available", declaration: "I hereby declare that the information given above is true to the best of my knowledge and belief." } },
  { ...t("envoy", "Envoy", "formal", "plexserif", "#1c1d1f", true, "Photo", "Gulf and overseas roles, senior posts", "A refined formal CV with a framed photo and clean detail table."), photo: true, sample: { personal: "Date of birth: 14 March 2001\nNationality: Indian\nPassport: Available", declaration: "I hereby declare that the information given above is true to the best of my knowledge and belief." } },
  t("quartz", "Quartz", "label", "plex", "#0f766e", true, "Modern", "Engineering, QA, data", "Teal labels on IBM Plex. Precise and clear."),
];

export const FREE_COUNT = TEMPLATES.filter((x) => !x.premium).length;
export const PREMIUM_COUNT = TEMPLATES.length - FREE_COUNT;
export const CATEGORIES: Category[] = ["Photo", "Simple", "Modern", "Executive", "Editorial", "Compact"];

/** Six to show on the homepage, mixing free and premium. */
export const FEATURED = ["classic", "nova", "proof", "executive", "vista", "atelier"];

export const getTemplate = (id: string) => TEMPLATES.find((x) => x.id === id) ?? TEMPLATES[0];
