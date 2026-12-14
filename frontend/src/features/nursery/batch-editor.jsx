"use client";

import { useState } from "react";
import { PhotoPicker } from "@/features/nursery/photo-picker";
import { spaceName } from "@/features/nursery/space-name";
import { apiClient } from "@/lib/api-client";

const keys = ["crop", "variety", "sowing_date", "planting_date", "expected_ready_date", "seasonal_suitability", "seed_quantity", "germinated_count", "plant_count", "tray_count", "plants_per_tray", "growth_stage", "shed_id", "section", "status", "is_sample", "notes", "photo_file_ids"];
const input = "mt-1 w-full rounded-lg border border-[#cbd5ce] bg-white px-3 py-2 text-sm";

export function BatchEditor({ shed, batch, onCancel, onSaved }) {
  const [form, setForm] = useState(() => batch ? Object.fromEntries(keys.map(key => [key, batch[key] ?? (key === "photo_file_ids" ? [] : key === "is_sample" ? false : "")])) : { crop: "", variety: "", sowing_date: "", planting_date: "", expected_ready_date: "", seasonal_suitability: "", seed_quantity: "", germinated_count: 0, plant_count: 0, tray_count: "", plants_per_tray: "", growth_stage: "sown", shed_id: shed.id, section: shed.sections[0] || "", status: "active", is_sample: !!shed.is_sample, notes: "", photo_file_ids: [] });
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [error, setError] = useState("");
  const update = (key, value) => setForm(current => ({ ...current, [key]: value }));
  async function save(event) {
    event.preventDefault();
    if (+form.germinated_count > +form.seed_quantity || +form.plant_count > +form.germinated_count) { setError("Current plants cannot exceed germinated seeds, and germinated seeds cannot exceed seeds sown."); return; }
    if (!!form.tray_count !== !!form.plants_per_tray) { setError("Enter both tray count and plants per tray."); return; }
    if (form.tray_count && +form.plant_count > +form.tray_count * +form.plants_per_tray) { setError("Current plants cannot exceed total tray capacity."); return; }
    setBusy(true); setError("");
    try {
      const payload = { ...form, planting_date: form.planting_date || null, expected_ready_date: form.expected_ready_date || null, seed_quantity: Number(form.seed_quantity), germinated_count: Number(form.germinated_count), plant_count: Number(form.plant_count), tray_count: form.tray_count ? Number(form.tray_count) : null, plants_per_tray: form.plants_per_tray ? Number(form.plants_per_tray) : null };
      const saved = batch ? await apiClient.updateNurseryBatch(batch.id, payload) : await apiClient.createNurseryBatch(payload);
      await onSaved(saved);
    } catch (err) { setError(err.message || "Could not save this batch."); } finally { setBusy(false); }
  }
  const field = (label, name, type = "text", required = true) => <label className="block text-sm font-medium">{label}<input className={input} type={type} required={required} min={type === "number" ? (["seed_quantity", "tray_count", "plants_per_tray"].includes(name) ? 1 : 0) : undefined} max={type === "number" ? 10000000 : undefined} value={form[name]} onChange={e => update(name, e.target.value)}/></label>;
  return <form onSubmit={save} className="mt-5 space-y-4 rounded-xl border border-[#bdd8c4] bg-[#f7fbf7] p-4">
    <div className="flex justify-between gap-3"><div><h3 className="font-semibold">{batch ? "Edit batch" : "Add batch"}</h3><p className="text-xs text-[#53685b]">{spaceName(shed)}{shed.is_sample ? " · Sample data" : ""}</p></div><button type="button" onClick={onCancel} className="text-sm text-[#365f43]">Cancel</button></div>
    {error && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-800">{error}</p>}
    <div className="grid gap-3 sm:grid-cols-2">
      {field("Crop", "crop")}{field("Variety", "variety")}{field("Sowing date", "sowing_date", "date")}{field("Expected ready date (optional)", "expected_ready_date", "date", false)}{field("Planting date (optional)", "planting_date", "date", false)}{field("Seasonal suitability (optional)", "seasonal_suitability", "text", false)}{field("Seeds sown", "seed_quantity", "number")}{field("Germinated count", "germinated_count", "number")}{field("Current plants", "plant_count", "number")}{field("Number of trays (optional)", "tray_count", "number", false)}{field("Plant capacity per tray (optional)", "plants_per_tray", "number", false)}
      <label className="text-sm font-medium">Section<select className={input} required value={form.section} onChange={e => update("section", e.target.value)}><option value="">Select section</option>{shed.sections.map(section => <option key={section} value={section}>{section}</option>)}</select></label>
      <label className="text-sm font-medium">Growth stage<select className={input} value={form.growth_stage} onChange={e => update("growth_stage", e.target.value)}><option value="sown">Sown</option><option value="germination">Germination</option><option value="seedling">Seedling</option><option value="ready">Ready</option></select></label>
      <label className="text-sm font-medium">Status<select className={input} value={form.status} onChange={e => update("status", e.target.value)}><option value="active">Active</option><option value="closed">Closed</option></select></label>
    </div>
    {form.tray_count && form.plants_per_tray && <p className="text-sm text-[#53685b]">Total tray capacity: {(+form.tray_count * +form.plants_per_tray).toLocaleString()} plants</p>}
    {field("Care notes (optional)", "notes", "text", false)}
    <PhotoPicker bucket="seedling-images" ids={form.photo_file_ids} onChange={ids => update("photo_file_ids", ids)} onBusyChange={setPhotoBusy}/>
    <button type="submit" disabled={busy || photoBusy} className="rounded-lg bg-[#0A5030] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving..." : "Save batch"}</button>
  </form>;
}
