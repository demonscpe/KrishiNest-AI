"use client";
import { useEffect, useState } from "react";
import { ScanLine, Sparkles, Upload } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { apiClient } from "@/lib/api-client";

const types = [["disease", "Disease detection"], ["plant", "Plant identification"], ["pest", "Pest detection"]];
export default function PlantScanPage() {
  const [type, setType] = useState("disease"), [file, setFile] = useState(null), [preview, setPreview] = useState("");
  const [result, setResult] = useState(null), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => { if (!file) { setPreview(""); return; } const url = URL.createObjectURL(file); setPreview(url); return () => URL.revokeObjectURL(url); }, [file]);
  function choose(event) {
    const next = event.target.files?.[0]; event.target.value = ""; setResult(null); setError("");
    if (!next) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type) || next.size > 5 * 1024 * 1024) { setFile(null); setError("Choose a JPEG, PNG or WebP image up to 5 MB."); return; }
    setFile(next);
  }
  async function run() {
    if (!file) { setError("Choose a plant image first."); return; }
    setBusy(true); setError(""); setResult(null);
    try {
      const image = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error("Could not read the image.")); reader.readAsDataURL(file); });
      setResult(await apiClient.scanPlant({ scan_type: type, image }));
    } catch (err) { setError(err.message || "Could not analyze the image."); } finally { setBusy(false); }
  }
  return <div className="space-y-6"><PageHeader title="AI plant scan" description="Identify a plant or screen a photo for signs of disease or pests." breadcrumbs={[{ label: "Home", href: "/" }, { label: "AI plant scan" }]}/>
    <div className="grid gap-6 lg:grid-cols-2"><section className="space-y-5 rounded-xl border bg-white p-6"><div><h2 className="flex items-center gap-2 text-lg font-semibold"><ScanLine size={20} className="text-[#0A5030]"/> Analyze a plant photo</h2><p className="mt-1 text-sm text-slate-500">Use a clear, well-lit photo showing the plant or affected area.</p></div>
      <fieldset disabled={busy}><legend className="mb-2 text-sm font-medium">What would you like to check?</legend><div className="flex flex-wrap gap-2">{types.map(([value, label]) => <button type="button" key={value} aria-pressed={type === value} onClick={() => { setType(value); setResult(null); setError(""); }} className={`rounded-lg border px-3 py-2 text-sm ${type === value ? "border-[#0A5030] bg-[#eaf5ed] text-[#0A5030]" : "bg-white"}`}>{label}</button>)}</div></fieldset>
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-[#a9c7b0] bg-[#f6faf6] p-6 text-center text-sm text-[#0A5030]"><Upload size={24}/><span className="font-medium">Choose or take a photo</span><span className="text-xs text-slate-500">JPEG, PNG or WebP, up to 5 MB</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} disabled={busy} className="sr-only"/></label>
      {preview && <div><img src={preview} alt="Selected plant for analysis" className="max-h-64 w-full rounded-lg object-contain"/><p className="mt-2 break-all text-xs text-slate-500">{file.name}</p></div>}
      <p className="text-xs text-slate-500">Your photo is sent to OpenRouter and its model provider for analysis.</p>{error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <button type="button" disabled={busy || !file} onClick={() => void run()} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0A5030] px-4 py-3 font-semibold text-white disabled:opacity-50"><Sparkles size={18}/>{busy ? "Analyzing photo..." : "Analyze photo"}</button></section>
      <section className="rounded-xl border bg-white p-6" aria-live="polite">{result ? <div className="space-y-5"><div><p className="text-xs font-semibold uppercase tracking-wide text-[#0A5030]">AI assessment</p><h2 className="mt-2 text-xl font-bold">{result.title}</h2><p className="mt-2 text-sm leading-6 text-slate-700">{result.assessment}</p></div><div><h3 className="font-semibold">Visible observations</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">{result.observations.map((item, i) => <li key={i}>{item}</li>)}</ul></div><div><h3 className="font-semibold">Suggested next steps</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">{result.next_steps.map((item, i) => <li key={i}>{item}</li>)}</ul></div><p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{result.uncertainty} An image alone cannot confirm a diagnosis. Consult a local agriculture expert before treatment.</p></div> : <div className="flex min-h-64 flex-col items-center justify-center text-center text-slate-500"><Sparkles size={30} className="text-[#0A5030]"/><h2 className="mt-3 font-semibold text-slate-800">{busy ? "Analyzing your photo" : "Your assessment will appear here"}</h2><p className="mt-1 text-sm">{busy ? "This may take a moment." : "Choose a scan type and upload a clear photo to begin."}</p></div>}</section></div></div>;
}
