const timeValue = value => { const n = Date.parse(value || ""); return Number.isFinite(n) ? n : 0; };
const dayString = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
export function buildNotifications(data, role, today = new Date()) {
  const result = [], day = dayString(today);
  const add = (id, title, detail, source, href, timestamp, level = "info") => result.push({ id, title, detail, source, href, timestamp: timestamp || null, level });
  for (const o of data.orders || []) {
    const stage = { requested: "requested", confirmed: "confirmed", ready: "ready for handover", delivered: "handed over", cancelled: "cancelled", rejected: "declined" }[o.status];
    if (!stage) continue;
    if (role === "nursery_owner" && !["requested", "confirmed", "ready"].includes(o.status) && timeValue(o.updated_at) < today.getTime() - 7*86400000) continue;
    if (role === "farmer" && timeValue(o.updated_at) < today.getTime() - 30*86400000) continue;
    const title = role === "nursery_owner" && o.status === "requested" ? `New order request: ${o.crop} - ${o.variety}` : `${o.crop} - ${o.variety}: order ${stage}`;
    add(`order:${o.id}:${o.status}:${o.updated_at || o.created_at}`, title, `${o.plants} plants · Order ${String(o.id).slice(0,8)}${role === "nursery_owner" && o.farmer_name ? ` · ${o.farmer_name}` : ""}`, "Orders", "/orders", o.updated_at || o.created_at, o.status === "requested" && role === "nursery_owner" ? "attention" : "info");
  }
  if (role !== "nursery_owner") return result.sort((a,b) => timeValue(b.timestamp) - timeValue(a.timestamp));
  const spaces = new Map((data.spaces || []).map(space => [space.id, space]));
  for (const b of data.batches || []) {
    if (b.is_sample || b.status !== "active") continue;
    const place = spaces.get(b.shed_id)?.name || "Growing space";
    const when = b.updated_at || b.created_at;
    if (b.growth_stage === "ready") add(`batch-ready:${b.id}:${when}`, `${b.crop} - ${b.variety} marked ready`, `${place} · ${b.section} · ${b.plant_count} recorded plants`, "Batches", "/seedlings", when);
    else if (b.expected_ready_date && b.expected_ready_date <= day) add(`batch-due:${b.id}:${b.expected_ready_date}`, `${b.crop} - ${b.variety} expected ready`, `${place} · Expected ${b.expected_ready_date}. Check the batch stage.`, "Batches", "/seedlings", null, "attention");
    if (timeValue(b.created_at) >= today.getTime() - 7*86400000) add(`batch-created:${b.id}:${b.created_at}`, `New batch: ${b.crop} - ${b.variety}`, `${place} · ${b.section} · Sown ${b.sowing_date || "date not recorded"}`, "Planting", "/seedlings", b.created_at);
  }
  for (const s of data.spaces || []) {
    if (s.is_sample) continue;
    if (s.capacity > 0 && s.occupied >= s.capacity) add(`space-full:${s.id}:${s.occupied}:${s.capacity}`, `${s.name} has reached capacity`, `${s.occupied} of ${s.capacity} plant spaces occupied.`, "Growing spaces", "/seedlings", null, "attention");
    if (timeValue(s.created_at) >= today.getTime() - 7*86400000) add(`space-created:${s.id}:${s.created_at}`, `Growing space added: ${s.name}`, `${s.structure_type?.replaceAll("_", " ") || "Growing space"} · Capacity ${s.capacity}`, "Growing spaces", "/seedlings", s.created_at);
  }
  for (const s of data.seeds || []) {
    if (s.expiry_date && s.expiry_date < day) add(`seed-expired:${s.id}:${s.expiry_date}`, `Seed lot expired: ${s.crop} - ${s.variety}`, `Expiry date ${s.expiry_date}. Review this seed lot.`, "Seeds", "/seeds", null, "attention");
    if (s.quantity === 0 || (s.low_stock_threshold != null && s.quantity <= s.low_stock_threshold)) add(`seed-low:${s.id}:${s.quantity}:${s.low_stock_threshold}`, `${s.crop} - ${s.variety}: ${s.quantity === 0 ? "out of stock" : "low seed stock"}`, `${s.quantity} ${s.unit} recorded${s.low_stock_threshold != null ? ` · Threshold ${s.low_stock_threshold}` : ""}`, "Seeds", "/seeds", s.updated_at, "attention");
  }
  for (const issue of data.issues || []) if (issue.status === "open") add(`issue:${issue.id}:${issue.updated_at || issue.created_at}`, `Open issue: ${issue.title}`, `Assigned to ${issue.owner || "unassigned"}`, "Issues", "/orders", issue.updated_at || issue.created_at, "attention");
  return result.sort((a,b) => timeValue(b.timestamp) - timeValue(a.timestamp));
}
