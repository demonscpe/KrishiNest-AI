"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Package, ClipboardList, CheckCircle2, Clock3 } from "lucide-react";
import { OrdersPanel } from "@/features/nursery/orders-panel";
import { useAuth } from "@/features/auth/auth-context";
import { useNotifications } from "@/features/notifications/notification-context";
import { apiClient } from "@/lib/api-client";
import { PageHeader } from "@/components/shared/page-header";
import { recordsToCsv, downloadCsv } from "@/features/nursery/report-csv";
import { downloadOrderDocument } from "@/features/orders/order-document";

const money = value => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value || 0);
const labels = { requested: "Requested", confirmed: "Confirmed", ready: "Ready for handover", delivered: "Handed over", cancelled: "Cancelled", rejected: "Declined" };
const actions = { requested: [["confirmed", "Confirm"], ["rejected", "Decline"]], confirmed: [["ready", "Mark ready"], ["cancelled", "Cancel"]], ready: [["delivered", "Complete handover"], ["cancelled", "Cancel"]] };

function MarketplaceOrders({ owner, onStockChange }) {
  const { refresh: refreshNotifications } = useNotifications();
  const [orders, setOrders] = useState([]), [loading, setLoading] = useState(true), [error, setError] = useState(""), [notice, setNotice] = useState(""), [busy, setBusy] = useState("");
  const requestVersion = useRef(0);
  const [search, setSearch] = useState(""), [status, setStatus] = useState("all");
  const load = useCallback(async (silent = false) => { const version = ++requestVersion.current; if (!silent) setLoading(true); try { const result = await apiClient.listMarketplaceOrders(); if (version === requestVersion.current) { setOrders(result); setError(""); } } catch (err) { if (version === requestVersion.current) setError(err.message); } finally { if (version === requestVersion.current) setLoading(false); } }, []);
  useEffect(() => { void load(); return () => { requestVersion.current += 1; }; }, [load]);
  useEffect(() => {
    if (busy) return;
    const refresh = () => { if (!document.hidden) void load(true); };
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
  }, [busy, load]);
  const visible = useMemo(() => orders.filter(o => (status === "all" || o.status === status) && `${o.crop} ${o.variety} ${o.id} ${o.farmer_name} ${o.nursery_name || ""}`.toLowerCase().includes(search.trim().toLowerCase())), [orders, search, status]);
  function exportOrders() {
    const records = visible.map(({ id, created_at, updated_at, status, crop, variety, quantity, unit, plants, unit_price, subtotal, farmer_name, phone, nursery_name, nursery_contact, fulfilment, address, notes }) => ({ id, created_at, updated_at, status, crop, variety, quantity, unit, plants, unit_price, subtotal, farmer_name, phone, nursery_name, nursery_contact, fulfilment, address, notes }));
    downloadCsv(recordsToCsv([{ type: "marketplace_order", records }]), "marketplace-orders.csv");
  }
  async function update(order, next) {
    if (next === "delivered" && !window.confirm("Confirm handover? This deducts the requested plants from the batch.")) return;
    if (["cancelled", "rejected"].includes(next) && !window.confirm(`${next === "rejected" ? "Decline" : "Cancel"} this request?`)) return;
    requestVersion.current += 1; setLoading(false); setBusy(order.id); setError(""); setNotice("");
    try { const updated = await apiClient.updateMarketplaceOrder(order.id, next); setOrders(current => current.map(item => item.id === order.id ? updated : item)); setNotice(`Order ${labels[next].toLowerCase()}.`); void refreshNotifications(); if (next === "delivered") await onStockChange?.(); }
    catch (err) { setError(err.message); } finally { setBusy(""); }
  }
  const stats = [["Total requests", orders.length, ClipboardList], ["Awaiting response", orders.filter(o => o.status === "requested").length, Clock3], ["In progress", orders.filter(o => ["confirmed", "ready"].includes(o.status)).length, Package], ["Handed over", orders.filter(o => o.status === "delivered").length, CheckCircle2]];
  return <div className="space-y-5"><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map(([label,value,Icon]) => <div key={label} className="rounded-xl border bg-white p-4"><Icon size={18} className="text-green-700"/><p className="mt-3 text-2xl font-semibold text-[#193b27]">{loading ? "—" : value}</p><p className="mt-1 text-xs text-slate-500">{label}</p></div>)}</div>
    <section className="rounded-xl border bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-lg font-semibold">{owner ? "Marketplace requests" : "My marketplace orders"}</h2><p className="mt-1 text-sm text-slate-500">{owner ? "Review requests from farmers and update their progress." : "Follow your requests from nursery response through handover."}</p></div><Link href="/marketplace" className="text-sm font-medium text-green-800 underline">Browse marketplace</Link></div>
      <div className="mt-4 rounded-lg bg-[#f2f8f3] p-3 text-xs leading-5 text-[#4d6853]">Requests do not reserve stock. The nursery confirms availability and any delivery charge directly. Stock is deducted when the nursery records handover; payment is arranged separately.</div>
      {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}{notice && <p role="status" className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      <div className="mt-4 flex flex-wrap gap-2"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search crop, variety or order" aria-label="Search orders" className="min-w-[180px] flex-1 rounded-lg border px-3 py-2 text-sm"/><select value={status} onChange={e => setStatus(e.target.value)} aria-label="Filter orders by status" className="rounded-lg border bg-white px-3 py-2 text-sm"><option value="all">All statuses</option>{Object.entries(labels).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select><button type="button" onClick={() => void load()} className="rounded-lg border px-3 py-2 text-sm text-green-800">Refresh</button><button type="button" disabled={loading || !visible.length} onClick={exportOrders} className="rounded-lg border px-3 py-2 text-sm font-medium text-green-800 disabled:opacity-50">Download filtered CSV</button></div>
      {loading ? <p className="mt-5 text-sm text-slate-500">Loading orders...</p> : !visible.length ? <p className="mt-5 rounded-lg border border-dashed p-5 text-sm text-slate-500">{orders.length ? "No orders match these filters." : "No marketplace requests yet."}</p> : <div className="mt-4 space-y-3">{visible.map(o => <article key={o.id} className="rounded-xl border border-[#e0eae1] p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-slate-500">Order {o.id.slice(0, 8)} · {new Date(o.created_at).toLocaleDateString("en-IN")}</p><h3 className="mt-1 font-semibold text-[#1b452b]">{o.crop} - {o.variety}</h3><p className="mt-1 text-sm text-slate-600">{o.quantity} {o.unit === "tray" ? "trays" : "plants"} · {o.plants} plants · Batch {o.batch_id.slice(0, 8)}</p></div><span className="rounded-full bg-[#edf6ed] px-3 py-1 text-xs font-semibold text-[#26683a]">{labels[o.status] || o.status}</span></div><div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2"><p><strong className="text-slate-700">Seedling subtotal:</strong> {money(o.subtotal)} <span className="text-xs">(delivery extra, if applicable)</span></p><p><strong className="text-slate-700">Fulfilment:</strong> {o.fulfilment === "pickup" ? "Nursery pickup" : "Delivery requested"}</p>{owner ? <><p><strong className="text-slate-700">Farmer:</strong> {o.farmer_name}</p><p><strong className="text-slate-700">Contact:</strong> {o.phone}</p>{o.fulfilment === "delivery" && <p className="break-words sm:col-span-2"><strong className="text-slate-700">Address:</strong> {o.address}</p>}</> : <div className="space-y-1 break-words"><p><strong className="text-slate-700">Nursery:</strong> {o.nursery_name || "Name not recorded"}</p><p><strong className="text-slate-700">Nursery contact:</strong> {o.nursery_contact}</p></div>}{o.notes && <p className="break-words sm:col-span-2"><strong className="text-slate-700">Notes:</strong> {o.notes}</p>}</div><div className="mt-4 flex flex-wrap gap-2">{!owner && <button type="button" onClick={() => downloadOrderDocument(o)} className="rounded-lg border border-green-200 px-3 py-2 text-xs font-semibold text-green-800">Download order summary</button>}{(owner ? actions[o.status] || [] : o.status === "requested" ? [["cancelled", "Cancel request"]] : []).map(([next,label]) => <button type="button" key={next} disabled={Boolean(busy)} onClick={() => void update(o, next)} className={`rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-50 ${["rejected", "cancelled"].includes(next) ? "border-red-200 text-red-700" : "border-green-200 bg-green-50 text-green-800"}`}>{busy === o.id ? "Updating..." : label}</button>)}</div></article>)}</div>}
    </section>
  </div>;
}
export default function OrdersPage() {
  const { isLoading, isAuthenticated, role, uid } = useAuth();
  const [batches, setBatches] = useState([]), [batchError, setBatchError] = useState("");
  const owner = isAuthenticated && role === "nursery_owner";
  const loadBatches = useCallback(async () => { try { setBatches(await apiClient.listNurseryBatches()); setBatchError(""); } catch (err) { setBatchError(err.message); } }, []);
  useEffect(() => { if (owner) void loadBatches(); }, [owner, loadBatches]);
  if (isLoading) return <p>Loading orders...</p>;
  if (!isAuthenticated) return <div className="space-y-4"><PageHeader title="Orders" description="Sign in to view your marketplace orders."/><Link href="/login" className="text-green-800 underline">Sign in</Link></div>;
  if (!owner && role !== "farmer") return <div><PageHeader title="Orders" description="Marketplace orders are available to farmer and nursery owner accounts."/></div>;
  return <div className="space-y-6"><PageHeader title={owner ? "Orders and fulfilment" : "My orders"} description={owner ? "Manage marketplace requests and your nursery orders." : "Track your seedling requests and nursery responses."} breadcrumbs={[{label: "Home", href: "/"}, {label: "Orders"}]}/><MarketplaceOrders key={`${uid}:${role}`} owner={owner} onStockChange={loadBatches}/>{owner && <><div><h2 className="text-lg font-semibold">Other nursery orders</h2><p className="mt-1 text-sm text-slate-500">Orders entered manually and logistics issues are managed separately below.</p></div>{batchError && <p role="alert" className="text-sm text-red-700">{batchError}</p>}<OrdersPanel batches={batches} onStockChange={loadBatches}/></>}</div>;
}
