const DAY_MS = 86400000;
export function calculateDemand(batches, orders, now = Date.now()) {
  const live = batches.filter(batch => !batch.is_sample);
  const byId = new Map(live.map(batch => [batch.id, batch]));
  const active = live.filter(batch => batch.status === "active");
  const sampleIds = new Set(batches.filter(batch => batch.is_sample).map(batch => batch.id));
  const validOrders = orders.filter(order => !sampleIds.has(order.batch_id) && Number.isFinite(order.quantity) && order.quantity > 0);
  const pending = validOrders.filter(order => order.status === "pending");
  const pendingByBatch = new Map();
  pending.forEach(order => pendingByBatch.set(order.batch_id, (pendingByBatch.get(order.batch_id) || 0) + order.quantity));
  const coverage = [...pendingByBatch].map(([id, quantity]) => { const batch = byId.get(id); const available = batch?.status === "active" ? batch.plant_count || 0 : 0; return { id, batch, pending: quantity, available, shortage: Math.max(0, quantity - available) }; });
  const period = [0, 0, 0]; let unassigned = 0, fulfilledCount = 0;
  const crops = new Map();
  for (const order of validOrders) {
    if (order.status !== "fulfilled") continue;
    const time = Date.parse(order.updated_at), age = now - time;
    if (!Number.isFinite(time) || age < 0 || age >= 90 * DAY_MS) continue;
    const bucket = 2 - Math.floor(age / (30 * DAY_MS)); period[bucket] += order.quantity; fulfilledCount++;
    const batch = byId.get(order.batch_id);
    if (batch?.crop) crops.set(batch.crop, (crops.get(batch.crop) || 0) + order.quantity); else unassigned += order.quantity;
  }
  const dates = validOrders.map(order => Date.parse(order.created_at)).filter(time => Number.isFinite(time) && time <= now);
  const earliest = dates.length ? Math.min(...dates) : null;
  const historySpan = earliest === null ? 0 : Math.floor((now - earliest) / DAY_MS);
  const readyForEstimate = historySpan >= 90 && fulfilledCount >= 2;
  return {
    activePlants: active.reduce((sum,batch) => sum + (batch.plant_count || 0), 0),
    readyPlants: active.filter(batch => batch.growth_stage === "ready").reduce((sum,batch) => sum + (batch.plant_count || 0), 0),
    pendingPlants: pending.reduce((sum,order) => sum + order.quantity, 0),
    shortage: coverage.reduce((sum,item) => sum + item.shortage, 0), coverage,
    recentFulfilled: period.reduce((a,b) => a+b, 0), fulfilledCount, historySpan,
    estimate: readyForEstimate ? Math.round(period.reduce((a,b) => a+b, 0) / 3) : null,
    periods: [{ label: "Days 90-61", plants: period[0] }, { label: "Days 60-31", plants: period[1] }, { label: "Last 30 days", plants: period[2] }],
    crops: [...crops].map(([crop, plants]) => ({ crop, plants })).sort((a,b) => b.plants - a.plants),
    unassigned, sampleExcluded: batches.length - live.length,
  };
}
