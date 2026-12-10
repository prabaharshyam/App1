export type TemplateId = "classic" | "modern" | "compact" | "executive" | "elegant" | "bold";

export type TemplateDef = { id: TemplateId; name: string; premium: boolean; blurb: string; bestFor: string };

export const TEMPLATES: TemplateDef[] = [
  { id: "classic", name: "Classic", premium: false, blurb: "Centred name, clean rules, timeless.", bestFor: "Any role, campus placements" },
  { id: "modern", name: "Modern", premium: false, blurb: "Left-aligned, emerald section heads.", bestFor: "Tech, analytics, startups" },
  { id: "compact", name: "Compact", premium: false, blurb: "Dense and tidy. Fits more on one page.", bestFor: "Experienced profiles" },
  { id: "executive", name: "Executive", premium: true, blurb: "Ink header band with confident type.", bestFor: "Managers, senior roles" },
  { id: "elegant", name: "Elegant", premium: true, blurb: "Editorial serif with generous spacing.", bestFor: "Marketing, design, consulting" },
  { id: "bold", name: "Bold", premium: true, blurb: "Big name, accent rail, high contrast.", bestFor: "Sales, product, leadership" },
];

export const getTemplate = (id: string) => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
