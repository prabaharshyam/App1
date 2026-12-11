// Fills the job application in the current tab with the profile synced from cvtweak.in.
// It never presses submit: the person checks every field and submits themselves.

/** Runs inside the page (and its Greenhouse frames). Must be self-contained. */
function fillForm(p) {
  const RULES = [
    ["firstName", /first.?name|given.?name|fname|forename/],
    ["lastName", /last.?name|family.?name|surname|lname/],
    ["email", /e-?mail/],
    ["phone", /phone|mobile|\btel\b|contact.?number/],
    ["linkedin", /linkedin/],
    ["github", /github/],
    ["website", /website|portfolio|personal.?(site|url)|\bblog\b|other.?url|urls\[other\]/],
    ["currentCompany", /current.?(company|employer)|\bcompany\b|employer|\borg\b|organi[sz]ation/],
    ["currentTitle", /current.?(title|role|designation|position)|job.?title|designation/],
    ["location", /location|\bcity\b|where.*(based|live)|current.?address/],
    ["fullName", /full.?name|\bname\b|your.?name/],
  ];
  const AVOID = /school|university|college|reference|referr|hiring.?manager|emergency|why|how|describe|tell us|cover|salary|ctc|notice|visa|sponsor|gender|race|veteran|disability|pronoun|preferred/;

  const labelOf = (el) => {
    const bits = [el.name, el.id, el.getAttribute("autocomplete"), el.placeholder, el.getAttribute("aria-label")];
    if (el.id) { const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`); if (l) bits.push(l.textContent); }
    const wrap = el.closest("label"); if (wrap) bits.push(wrap.textContent);
    const lb = el.getAttribute("aria-labelledby"); if (lb) lb.split(/\s+/).forEach((id) => { const n = document.getElementById(id); if (n) bits.push(n.textContent); });
    // Ashby and Lever put the question text in a nearby container
    const box = el.closest(".application-question, .field, [class*='_fieldEntry'], [class*='question'], li");
    if (box && !wrap) { const t = box.querySelector("label, .application-label, [class*='label']"); if (t) bits.push(t.textContent); }
    return bits.filter(Boolean).join(" ").toLowerCase().replace(/\s+/g, " ").slice(0, 200);
  };
  const setValue = (el, v) => {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, v); // works with React-controlled inputs
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.dispatchEvent(new Event("blur", { bubbles: true }));
  };

  const filled = [];
  const used = new Set();
  const fields = [...document.querySelectorAll("input, textarea")].filter((el) => {
    const t = (el.getAttribute("type") || "text").toLowerCase();
    if (!["text", "email", "tel", "url", "search", ""].includes(t)) return false;
    if (el.disabled || el.readOnly || el.value.trim()) return false; // never overwrite
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  for (const el of fields) {
    const d = labelOf(el);
    const type = (el.getAttribute("type") || "").toLowerCase();
    if (!d && !type) continue;
    if (el instanceof HTMLTextAreaElement && !/address|location/.test(d)) continue; // long answers are yours to write
    let key = type === "email" ? "email" : type === "tel" ? "phone" : "";
    if (!key) {
      if (AVOID.test(d) && !/linkedin|github|e-?mail|phone/.test(d)) continue;
      const hit = RULES.find(([, re]) => re.test(d));
      key = hit ? hit[0] : "";
    }
    // "Name" on a form that also asks first/last name is the full name only if there is no split
    if (!key || !p[key] || (used.has(key) && key !== "website")) continue;
    setValue(el, p[key]);
    used.add(key);
    el.style.outline = "2px solid #0f513d";
    el.style.outlineOffset = "2px";
    setTimeout(() => { el.style.outline = ""; el.style.outlineOffset = ""; }, 4000);
    filled.push(key);
  }
  return filled;
}

const $ = (id) => document.getElementById(id);
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };

chrome.storage.local.get(["profile", "syncedAt"], ({ profile, syncedAt }) => {
  if (!profile) { $("empty").hidden = false; return; }
  $("ready").hidden = false;
  $("p-name").textContent = profile.fullName;
  $("p-sub").textContent = [profile.email, profile.phone].filter(Boolean).join(" · ");
  $("p-sync").textContent = `From “${profile.label}”, updated ${ago(syncedAt || Date.now())}`;

  $("fill").addEventListener("click", async () => {
    const btn = $("fill"), out = $("result");
    btn.disabled = true; out.className = ""; out.textContent = "";
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      let results;
      try { results = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: fillForm, args: [profile] }); }
      catch { results = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: fillForm, args: [profile] }); }
      const n = results.reduce((s, r) => s + ((r && r.result) || []).length, 0);
      out.textContent = n ? `Filled ${n} field${n === 1 ? "" : "s"}. Check them, attach your resume, then submit.` : "No empty fields we could fill on this page. Open the application form and try again.";
    } catch (e) {
      out.className = "err";
      out.textContent = "This page can't be filled. Open the job's application form and try again.";
    }
    btn.disabled = false;
  });
});
