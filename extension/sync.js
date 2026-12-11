// Runs only on cvtweak.in. Copies the contact details from the resume you're working on
// into this extension's local storage, so the popup can fill application forms. Nothing is sent anywhere.
(() => {
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };

  function profile() {
    const store = read("cvt_versions_v1");
    const v = store && Array.isArray(store.list) ? store.list.find((x) => x.id === store.active) || store.list[0] : null;
    const r = (v && v.resume) || read("cvt_resume_v1");
    if (!r || !r.name) return null;
    const parts = String(r.name).trim().split(/\s+/);
    const links = String(r.links || "").split(/[·|,\n]| {2,}/).map((s) => s.trim()).filter(Boolean);
    const url = (s) => (/^https?:\/\//i.test(s) ? s : "https://" + s);
    const pick = (re) => { const l = links.find((x) => re.test(x)); return l ? url(l) : ""; };
    const current = (r.experience || []).find((e) => /present|current|now|till date/i.test(e.end || "")) || null;
    return {
      fullName: String(r.name).trim(),
      firstName: parts[0] || "",
      lastName: parts.length > 1 ? parts.slice(1).join(" ") : "",
      email: r.email || "",
      phone: r.phone || "",
      location: r.location || "",
      linkedin: pick(/linkedin\.com/i),
      github: pick(/github\.com/i),
      website: (() => { const l = links.find((x) => !/linkedin\.com|github\.com|@/i.test(x) && /\.[a-z]{2,}/i.test(x)); return l ? url(l) : ""; })(),
      currentTitle: (current && current.role) || r.title || "",
      currentCompany: (current && current.company) || "",
      label: (v && v.label) || "My resume",
    };
  }

  function sync() {
    const p = profile();
    if (p) chrome.storage.local.set({ profile: p, syncedAt: Date.now() });
  }
  sync();
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pagehide", sync);
  setInterval(sync, 15000);
})();
