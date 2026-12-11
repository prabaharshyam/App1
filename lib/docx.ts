/**
 * Word (.docx) export, built in the browser with no library.
 * One clean single-column layout that every ATS and recruiter can read and edit.
 * The photo is left out on purpose: Word resumes are usually uploaded to job portals.
 */
import { type Resume, splitLines, splitSkills } from "./resume";

/* ---------- tiny ZIP writer (stored, no compression) ---------- */
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
const crc32 = (b: Uint8Array) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

function zip(files: { name: string; data: string }[]): Blob {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const data = enc.encode(f.data);
    const crc = crc32(data);
    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(8, 0, true);
    lv.setUint32(14, crc, true); lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true);
    lv.setUint16(26, name.length, true); local.set(name, 30);
    const cen = new Uint8Array(46 + name.length);
    const cv = new DataView(cen.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
    cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true); cv.setUint32(42, offset, true); cen.set(name, 46);
    parts.push(local, data); central.push(cen);
    offset += local.length + data.length;
  }
  const size = central.reduce((n, c) => n + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
  ev.setUint32(12, size, true); ev.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end] as BlobPart[], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
}

/* ---------- WordprocessingML helpers ---------- */
const esc = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
type Run = { t: string; b?: boolean; i?: boolean; sz?: number; color?: string; tab?: boolean };
const run = (x: Run) =>
  x.tab ? "<w:r><w:tab/></w:r>"
    : `<w:r><w:rPr>${x.b ? "<w:b/>" : ""}${x.i ? "<w:i/>" : ""}${x.color ? `<w:color w:val="${x.color}"/>` : ""}${x.sz ? `<w:sz w:val="${x.sz}"/><w:szCs w:val="${x.sz}"/>` : ""}</w:rPr><w:t xml:space="preserve">${esc(x.t)}</w:t></w:r>`;
type Para = { before?: number; after?: number; rightTab?: boolean; bullet?: boolean; border?: string; align?: "right" | "center"; keepNext?: boolean };
const para = (runs: Run[], o: Para = {}) =>
  `<w:p><w:pPr>${o.keepNext ? "<w:keepNext/>" : ""}${o.border ? `<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="${o.border}"/></w:pBdr>` : ""}${o.rightTab ? `<w:tabs><w:tab w:val="right" w:pos="${TEXT_W}"/></w:tabs>` : o.bullet ? '<w:tabs><w:tab w:val="left" w:pos="300"/></w:tabs>' : ""}<w:spacing w:before="${o.before ?? 0}" w:after="${o.after ?? 40}"/>${o.bullet ? '<w:ind w:left="300" w:hanging="300"/>' : ""}${o.align ? `<w:jc w:val="${o.align}"/>` : ""}</w:pPr>${runs.map(run).join("")}</w:p>`;

const PAGE_W = 11906, PAGE_H = 16838, MARGIN = 850;
const TEXT_W = PAGE_W - 2 * MARGIN;
const INK = "1C1D1F", MUTED = "5B6170";

const toHex = (c: string | undefined) => {
  const m = (c || "").trim().match(/^#?([0-9a-f]{6})$/i);
  return m ? m[1].toUpperCase() : "1F3A8A";
};
const isIntern = (role: string) => /\b(intern|internship|trainee|apprentice)\b/i.test(role);

function documentXml(r: Resume, accentCss?: string): string {
  const A = toHex(accentCss);
  const out: string[] = [];
  const heading = (t: string) => out.push(para([{ t: t.toUpperCase(), b: true, sz: 22, color: A }], { before: 170, after: 60, border: A, keepNext: true }));
  const bullets = (s: string) => splitLines(s).forEach((b) => out.push(para([{ t: "•" }, { t: "", tab: true }, { t: b }], { bullet: true, after: 16 })));
  const row = (main: Run[], right: string) => out.push(para(right ? [...main, { t: "", tab: true }, { t: right, color: MUTED }] : main, { rightTab: !!right, before: 60, after: 10, keepNext: true }));
  const sub = (t: string) => out.push(para([{ t, i: true, color: MUTED }], { after: 20, keepNext: true }));
  const dates = (a: string, b: string) => [a, b].filter(Boolean).join(" – ");

  out.push(para([{ t: r.name || "Your Name", b: true, sz: 40, color: INK }], { after: 20 }));
  if (r.title) out.push(para([{ t: r.title, sz: 24, color: A }], { after: 60 }));
  const contact = [r.email, r.phone, r.location, ...r.links.split(/\s*[·|]\s*/)].map((s) => s.trim()).filter(Boolean);
  if (contact.length) out.push(para([{ t: contact.join("  |  "), sz: 19, color: MUTED }], { after: 60 }));

  const exp = r.experience.filter((e) => e.role || e.company || e.bullets);
  const edu = r.education.filter((e) => e.degree || e.school);
  const proj = r.projects.filter((p) => p.name || p.bullets);
  const allIntern = exp.length > 0 && exp.every((e) => isIntern(e.role));
  const fresher = exp.length === 0 || allIntern;

  const S = {
    summary: () => { if (r.summary) { heading("Summary"); out.push(para([{ t: r.summary }], { after: 40 })); } },
    experience: () => {
      if (!exp.length) return;
      heading(allIntern ? "Internships" : "Experience");
      for (const e of exp) {
        row([{ t: e.role, b: true }, ...(e.company ? [{ t: (e.role ? ", " : "") + e.company }] : [])], dates(e.start, e.end));
        if (e.location) sub(e.location);
        bullets(e.bullets);
      }
    },
    projects: () => {
      if (!proj.length) return;
      heading("Projects");
      for (const p of proj) { row([{ t: p.name, b: true }], p.link); bullets(p.bullets); }
    },
    education: () => {
      if (!edu.length) return;
      heading("Education");
      for (const e of edu) {
        row([{ t: e.degree, b: true }, ...(e.school ? [{ t: (e.degree ? ", " : "") + e.school }] : [])], dates(e.start, e.end));
        if (e.score) sub(e.score);
      }
    },
    list: (title: string, s: string | undefined, kind: "lines" | "inline" | "bullets") => {
      if (!s?.trim()) return;
      heading(title);
      if (kind === "inline") out.push(para([{ t: splitSkills(s).join(", ") }]));
      else if (kind === "bullets") bullets(s);
      else splitLines(s).forEach((l) => out.push(para([{ t: l }], { after: 20 })));
    },
  };

  S.summary();
  if (fresher) { S.education(); S.projects(); S.experience(); } else { S.experience(); S.projects(); S.education(); }
  S.list("Achievements", r.achievements, "bullets");
  S.list("Skills", r.skills, "inline");
  S.list("Certifications", r.certifications, "lines");
  S.list("Languages", r.languages, "inline");
  S.list("Volunteering", r.volunteering, "bullets");
  S.list("Interests", r.interests, "inline");
  if (r.personal?.trim()) {
    heading("Personal details");
    splitLines(r.personal).forEach((l) => {
      const i = l.indexOf(":");
      out.push(para(i > 0 ? [{ t: l.slice(0, i + 1), b: true }, { t: " " + l.slice(i + 1).trim() }] : [{ t: l }], { after: 20 }));
    });
  }
  if (r.declaration?.trim()) {
    heading("Declaration");
    out.push(para([{ t: r.declaration }], { after: 120, keepNext: true }));
    if (r.name) out.push(para([{ t: r.name, b: true }], { align: "right" }));
  }

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${out.join("")}<w:sectPr><w:pgSz w:w="${PAGE_W}" w:h="${PAGE_H}"/><w:pgMar w:top="${MARGIN}" w:right="${MARGIN}" w:bottom="${MARGIN}" w:left="${MARGIN}" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;
}

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:color w:val="${INK}"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="en-IN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="40" w:line="252" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>`;

export function resumeToDocx(r: Resume, accentCss?: string): Blob {
  return zip([
    { name: "[Content_Types].xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>` },
    { name: "_rels/.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>` },
    { name: "docProps/core.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${esc([r.name, "Resume"].filter(Boolean).join(" – "))}</dc:title><dc:creator>${esc(r.name || "")}</dc:creator></cp:coreProperties>` },
    { name: "word/_rels/document.xml.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` },
    { name: "word/styles.xml", data: STYLES },
    { name: "word/document.xml", data: documentXml(r, accentCss) },
  ]);
}
