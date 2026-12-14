"use client";
import { useState } from "react";
import Link from "next/link";
import { Download, FileSpreadsheet, Sprout } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { useAuth } from "@/features/auth/auth-context";
import { csvFilename, downloadCsv, recordsToCsv } from "@/features/nursery/report-csv";
import { apiClient } from "@/lib/api-client";

const reports = [
  { id: "nursery", title: "Complete nursery data", description: "Current nursery profile, growing spaces, batches, seed lots, listings, orders, issues, map and irrigation plans in one CSV.", file: "complete-nursery" },
  { id: "spaces", title: "Growing spaces", description: "Polyhouses, sheds, sections, capacity and recorded occupancy.", file: "growing-spaces" },
  { id: "batches", title: "Seedling batches and trays", description: "Crop, variety, dates, plant counts, tray counts and growing stage.", file: "seedling-batches" },
  { id: "seeds", title: "Seed lots", description: "Seed inventory, quantity, supplier, expiry and recorded quality details.", file: "seed-lots" },
  { id: "orders", title: "Nursery and marketplace orders", description: "Manual nursery orders and marketplace requests with their recorded status.", file: "nursery-orders" },
  { id: "listings", title: "Marketplace listings", description: "Your published and hidden listings, prices and contact details.", file: "marketplace-listings" },
  { id: "issues", title: "Nursery issues", description: "Recorded issues, assigned person and status.", file: "nursery-issues" },
];
const dateSuffix = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };

export default function ReportsPage() {
  const { isAuthenticated, isLoading, role } = useAuth();
  const [busy, setBusy] = useState(""), [error, setError] = useState(""), [notice, setNotice] = useState("");
  const [names, setNames] = useState({});
  async function generate(report) {
    setBusy(report.id); setError(""); setNotice("");
    try {
      const needs = (...ids) => ids.includes(report.id) || report.id === "nursery";
      const jobs = [];
      const add = (type, promise) => jobs.push(promise.then(records => ({ type, records: Array.isArray(records) ? records : records ? [records] : [] })));
      if (report.id === "nursery") add("nursery_profile", apiClient.getMyProfile());
      if (needs("spaces")) add("growing_space", apiClient.listNurserySheds());
      if (needs("batches")) add("seedling_batch", apiClient.listNurseryBatches());
      if (needs("seeds")) add("seed_lot", apiClient.listSeedLots());
      if (needs("orders")) { add("nursery_order", apiClient.listNurseryOrders()); add("marketplace_order", apiClient.listMarketplaceOrders()); }
      if (needs("listings")) add("marketplace_listing", apiClient.listMyListings());
      if (needs("issues")) add("nursery_issue", apiClient.listNurseryIssues());
      if (report.id === "nursery") add("nursery_map", apiClient.getNurseryLayout());
      const groups = await Promise.all(jobs);
      if (report.id === "nursery") {
        const spaces = groups.find(group => group.type === "growing_space")?.records || [];
        const plans = await Promise.all(spaces.map(async space => ({ space_id: space.id, space_name: space.name, ...(await apiClient.getIrrigationPlan(space.id)) })));
        groups.push({ type: "irrigation_plan", records: plans });
      }
      const filename = csvFilename(names[report.id], `${report.file}-${dateSuffix()}`);
      downloadCsv(recordsToCsv(groups), filename);
      setNotice(`${filename} downloaded with ${groups.reduce((sum, group) => sum + group.records.length, 0)} records.`);
    } catch (err) { setError(err.message || "Could not load the nursery data. Please try again."); }
    finally { setBusy(""); }
  }
  return <div className="space-y-6 pb-8"><PageHeader title="Nursery reports and downloads" description="Download your nursery records as CSV files." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Reports" }]}/>
    {isLoading ? <p className="text-sm text-slate-500">Checking your account...</p> : !isAuthenticated ? <div className="rounded-xl border bg-white p-6"><p>Sign in as a nursery owner to download your records.</p><Link href="/login" className="mt-3 inline-block text-sm font-semibold text-green-800 underline">Sign in</Link></div> : role !== "nursery_owner" ? <div className="rounded-xl border bg-white p-6 text-sm text-slate-600">Nursery reports are available to nursery owner accounts.</div> : <>
    <div className="rounded-xl border border-[#cfe3d2] bg-[#f1f8f1] p-4 text-sm leading-6 text-[#48614c]"><strong>Current nursery data.</strong> Each download loads the latest records for your signed-in nursery. The combined file includes the categories listed below, your profile, saved nursery map and irrigation plans. It does not include uploaded photo files, deleted records or historical audit records. CSV exports are for viewing, not re-importing.</div>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">Download failed: {error}</p>}{notice && <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{reports.map((report, index) => <section key={report.id} className={`flex flex-col rounded-2xl border bg-white p-5 ${index === 0 ? "border-[#a8d1b1] shadow-sm md:col-span-2 xl:col-span-3" : "border-[#e0e9e1]"}`}><div className="flex items-start gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf7ee] text-green-800">{index === 0 ? <Sprout size={20}/> : <FileSpreadsheet size={20}/>}</div><div><h2 className="font-semibold text-[#1b3e29]">{report.title}</h2><p className="mt-1 text-sm leading-6 text-slate-500">{report.description}</p></div></div><div className="mt-4 flex flex-1 flex-wrap items-end gap-3"><label className="min-w-[180px] flex-1 text-xs font-medium text-slate-600">File name (optional)<input className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal" value={names[report.id] || ""} onChange={e => setNames(current => ({ ...current, [report.id]: e.target.value }))} maxLength={100} placeholder={`${report.file}-${dateSuffix()}.csv`}/></label><button type="button" onClick={() => void generate(report)} disabled={Boolean(busy)} className="inline-flex items-center gap-2 rounded-lg bg-[#145c36] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0e4829] disabled:opacity-50"><Download size={16}/>{busy === report.id ? "Preparing..." : "Download CSV"}</button></div></section>)}</div>
    <p className="text-xs leading-5 text-slate-500">Order and profile exports may contain personal contact details. Keep downloaded files private. Cells beginning with spreadsheet formula characters are escaped for safe viewing.</p>
    </>}
  </div>;
}
