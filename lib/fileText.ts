"use client";
/**
 * Read resume files in the browser.
 * - PDFs are sent to the server as base64 (the AI reads them directly, scans included).
 * - Word (.docx) files are unzipped and turned into plain text right here, so no extra library is needed.
 */

export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;

export const toBase64 = (f: File) =>
  new Promise<string>((ok, bad) => {
    const rd = new FileReader();
    rd.onload = () => ok(String(rd.result).split(",")[1] || "");
    rd.onerror = () => bad(new Error("Couldn't read that file."));
    rd.readAsDataURL(f);
  });

export type FileKind = "pdf" | "docx" | "doc" | "other";
export function fileKind(f: File): FileKind {
  const n = f.name.toLowerCase();
  if (f.type === "application/pdf" || n.endsWith(".pdf")) return "pdf";
  if (n.endsWith(".docx") || f.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") return "docx";
  if (n.endsWith(".doc") || f.type === "application/msword") return "doc";
  return "other";
}

/* ---- minimal ZIP reader (enough for .docx) ---- */
type Entry = { name: string; method: number; size: number; offset: number };

function zipEntries(buf: ArrayBuffer): Entry[] {
  const v = new DataView(buf);
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) {
    if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("bad zip");
  const count = v.getUint16(eocd + 10, true);
  let p = v.getUint32(eocd + 16, true);
  const dec = new TextDecoder();
  const out: Entry[] = [];
  for (let i = 0; i < count; i++) {
    if (v.getUint32(p, true) !== 0x02014b50) break;
    const method = v.getUint16(p + 10, true);
    const size = v.getUint32(p + 20, true);
    const nameLen = v.getUint16(p + 28, true);
    const extraLen = v.getUint16(p + 30, true);
    const commentLen = v.getUint16(p + 32, true);
    const offset = v.getUint32(p + 42, true);
    out.push({ name: dec.decode(new Uint8Array(buf, p + 46, nameLen)), method, size, offset });
    p += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

async function readEntry(buf: ArrayBuffer, e: Entry): Promise<string> {
  const v = new DataView(buf);
  const start = e.offset + 30 + v.getUint16(e.offset + 26, true) + v.getUint16(e.offset + 28, true);
  const raw = new Uint8Array(buf, start, e.size);
  if (e.method === 0) return new TextDecoder().decode(raw);
  if (e.method !== 8) throw new Error("unsupported zip method");
  const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return await new Response(stream).text();
}

/* ---- WordprocessingML → text ---- */
function wordXmlToText(xml: string): string {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  let out = "";
  const walk = (n: Element) => {
    for (const c of Array.from(n.children)) {
      const tag = c.localName;
      if (tag === "t") out += c.textContent || "";
      else if (tag === "tab") out += "\t";
      else if (tag === "br" || tag === "cr") out += "\n";
      else if (tag === "instrText" || tag === "delText") continue; // field codes and tracked deletions
      else {
        walk(c);
        if (tag === "p") out += "\n";
        else if (tag === "tc") out += "\t";
      }
    }
  };
  walk(doc.documentElement);
  return out;
}

export async function docxToText(f: File): Promise<string> {
  const buf = await f.arrayBuffer();
  let entries: Entry[];
  try { entries = zipEntries(buf); } catch { throw new Error("We couldn't open that Word file. Try saving it as PDF and uploading that."); }
  const pick = (re: RegExp) => entries.filter((e) => re.test(e.name)).sort((a, b) => a.name.localeCompare(b.name));
  // Headers often hold the name and contact details, so read them first.
  const parts = [...pick(/^word\/header\d*\.xml$/), ...pick(/^word\/document\.xml$/), ...pick(/^word\/footer\d*\.xml$/)];
  if (!parts.some((e) => e.name === "word/document.xml")) throw new Error("That doesn't look like a Word resume. Try uploading a PDF.");
  const texts: string[] = [];
  for (const e of parts) texts.push(wordXmlToText(await readEntry(buf, e)));
  return texts.join("\n").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** What the server needs to read a resume file: PDF bytes or plain text. */
export async function resumeFilePayload(f: File): Promise<{ pdfBase64: string } | { text: string }> {
  const kind = fileKind(f);
  if (kind === "doc") throw new Error("That's an old Word (.doc) file. Open it and use “Save as” .docx or PDF, then upload again.");
  if (kind === "other") throw new Error("Please upload a PDF or Word (.docx) file.");
  if (f.size > MAX_UPLOAD_BYTES) throw new Error("Please upload a file under 3 MB.");
  if (kind === "pdf") return { pdfBase64: await toBase64(f) };
  const text = await docxToText(f);
  if (text.length < 100) throw new Error("We couldn't find much text in that file. Try uploading it as a PDF.");
  return { text };
}
