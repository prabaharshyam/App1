"use client";
import { useRef, useState } from "react";
import { STYLES, type ModelInfo } from "@/lib/headshot";

type Result = { status: "loading" | "done" | "error"; image?: string; seconds?: number; error?: string };

/* Shrink a photo to at most 1024px on the long side, as JPEG. Photos stay in this browser tab only. */
function shrink(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1024 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL("image/jpeg", 0.9));
    };
    img.onerror = () => reject(new Error("Could not read that image."));
    img.src = URL.createObjectURL(file);
  });
}

export default function HeadshotLab() {
  const [password, setPassword] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [style, setStyle] = useState("studio");
  const [models, setModels] = useState<ModelInfo[] | null>(null);
  const [unlockMsg, setUnlockMsg] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [results, setResults] = useState<Record<string, Result>>({});
  const input = useRef<HTMLInputElement>(null);

  async function addPhotos(files: FileList | null) {
    if (!files) return;
    const added = await Promise.all(Array.from(files).slice(0, 3).map(shrink)).catch(() => []);
    setPhotos(p => [...p, ...added].slice(0, 3));
    if (input.current) input.current.value = "";
  }

  async function unlock() {
    setUnlockMsg("Checking…");
    try {
      const res = await fetch("/api/headshot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password, action: "models" }) });
      const data = await res.json().catch(() => ({ error: `Error ${res.status}` }));
      if (!res.ok) { setModels(null); setUnlockMsg(data.error); return; }
      const list: ModelInfo[] = data.models;
      setModels(list);
      const google = list.filter(m => m.key.startsWith("google:")).map(m => m.key);
      setPicked(google.length ? google : list.map(m => m.key));
      setUnlockMsg(list.length ? "" : "Unlocked, but no image models are available. Check the API keys in Vercel.");
    } catch { setUnlockMsg("Network error. Try again."); }
  }

  async function run(model: string) {
    setResults(r => ({ ...r, [model]: { status: "loading" } }));
    try {
      const res = await fetch("/api/headshot", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, photos, style, model }),
      });
      const data = await res.json().catch(() => ({ error: `Error ${res.status}` }));
      setResults(r => ({ ...r, [model]: res.ok ? { status: "done", image: data.image, seconds: data.seconds } : { status: "error", error: data.error } }));
    } catch {
      setResults(r => ({ ...r, [model]: { status: "error", error: "Network error. Try again." } }));
    }
  }

  const busy = Object.values(results).some(r => r.status === "loading");
  const ready = models && photos.length > 0 && consent && picked.length > 0 && !busy;
  const byKey = Object.fromEntries((models ?? []).map(m => [m.key, m]));

  return (
    <div className="hl">
      <div className="hl-form">
        <label className="hl-field">
          <span>Lab password</span>
          <div className="hl-row">
            <input type="password" value={password} onChange={e => { setPassword(e.target.value); setModels(null); }} onKeyDown={e => e.key === "Enter" && password && unlock()} autoComplete="current-password" />
            <button type="button" className="btn btn-ink btn-sm" disabled={!password} onClick={unlock}>{models ? "Unlocked" : "Unlock"}</button>
          </div>
          {unlockMsg && <small className="hl-err-inline">{unlockMsg}</small>}
        </label>

        <div className="hl-field">
          <span>Your photos (1 to 3, clear face, good light)</span>
          <div className="hl-photos">
            {photos.map((p, i) => (
              <div key={i} className="hl-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p} alt={`Photo ${i + 1}`} />
                <button type="button" onClick={() => setPhotos(ps => ps.filter((_, j) => j !== i))} aria-label={`Remove photo ${i + 1}`}>×</button>
              </div>
            ))}
            {photos.length < 3 && (
              <button type="button" className="hl-add" onClick={() => input.current?.click()}>+ Add photo</button>
            )}
          </div>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={e => addPhotos(e.target.files)} />
        </div>

        <label className="hl-check">
          <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
          <span>These are photos of me, or the person in them has agreed to this test.</span>
        </label>

        <div className="hl-field">
          <span>Style</span>
          <div className="hl-chips">
            {Object.entries(STYLES).map(([k, s]) => (
              <button type="button" key={k} className={k === style ? "on" : ""} onClick={() => setStyle(k)}>{s.name}</button>
            ))}
          </div>
        </div>

        <div className="hl-field">
          <span>Models to compare</span>
          <div className="hl-chips">
            {!models && <small className="hl-hint">Unlock with the lab password to see the models.</small>}
            {models?.map(m => (
              <button type="button" key={m.key} className={picked.includes(m.key) ? "on" : ""}
                onClick={() => setPicked(p => p.includes(m.key) ? p.filter(x => x !== m.key) : [...p, m.key])}>
                {m.name} <small>{m.maker}{m.approxInr ? ` · ~₹${m.approxInr}` : ""}</small>
              </button>
            ))}
          </div>
        </div>

        <button type="button" className="btn btn-accent" disabled={!ready} onClick={() => picked.forEach(run)}>
          {busy ? "Creating headshots…" : `Create ${picked.length} headshot${picked.length === 1 ? "" : "s"}`}
        </button>
        <p className="hl-note">Photos go to the image service only to make these headshots and are not saved by CV Tweak.</p>
      </div>

      <div className="hl-results">
        {picked.map(k => {
          const r = results[k];
          const m = byKey[k];
          if (!m) return null;
          return (
            <figure key={k} className="hl-card">
              <div className="hl-frame">
                {!r && <span className="hl-empty">Not run yet</span>}
                {r?.status === "loading" && <span className="hl-empty">Working… (10–60 s)</span>}
                {r?.status === "error" && <span className="hl-err">{r.error}</span>}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {r?.status === "done" && <img src={r.image} alt={`Headshot by ${m.name}`} />}
              </div>
              <figcaption>
                <strong>{m.name}</strong> <span>{m.maker}{r?.seconds ? ` · ${r.seconds}s` : ""}</span>
                {r?.status === "done" && <a href={r.image} download={`headshot-${k.replace(/[^a-z0-9.-]+/gi, "-")}-${style}.jpg`}>Download</a>}
                {r && r.status !== "loading" && <button type="button" onClick={() => run(k)} disabled={!models || !photos.length || !consent}>Again</button>}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}
