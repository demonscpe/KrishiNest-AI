"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bot, CloudSun, MapPin, Package, QrCode, Sprout } from "lucide-react";
import { useLanguage } from "@/features/i18n/language-context";
import { useAuth } from "@/features/auth/auth-context";
import { useFarmerFields } from "@/features/farmer/use-farmer-fields";
import { Suggestions } from "@/features/farmer/farmer-resources";
import { weatherDescription } from "@/features/weather/weather-data";
import { apiClient } from "@/lib/api-client";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";

export default function FarmerDashboardPage() {
  const { t } = useLanguage();
  const { isAuthenticated, role, uid } = useAuth();
  const records = useFarmerFields();
  const [selectedId, setSelectedId] = useState("");
  const [market, setMarket] = useState({ listings: [], orders: [], loading: true });
  const [weather, setWeather] = useState({ status: "empty" });
  const selected = records.fields.find(field => field.id === selectedId) || records.fields[0];
  const boundary = selected?.boundary;
  const lat = boundary?.length ? boundary.reduce((sum, p) => sum + p.lat, 0) / boundary.length : null;
  const lng = boundary?.length ? boundary.reduce((sum, p) => sum + p.lng, 0) / boundary.length : null;
  useEffect(() => {
    let active = true;
    setMarket({ listings: [], orders: [], loading: true });
    Promise.allSettled([apiClient.listMarketplace(), isAuthenticated && role === "farmer" ? apiClient.listMarketplaceOrders() : Promise.resolve([])]).then(([l, o]) => {
      if (active) setMarket({ listings: l.status === "fulfilled" ? l.value : [], orders: o.status === "fulfilled" ? o.value : [], listingsError: l.status === "rejected" ? l.reason.message : "", ordersError: o.status === "rejected" ? o.reason.message : "", loading: false });
    });
    return () => { active = false; };
  }, [isAuthenticated, role, uid]);
  useEffect(() => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) { setWeather({ status: "empty" }); return; }
    let active = true, controller;
    const load = () => {
      controller?.abort(); controller = new AbortController(); setWeather({ status: "loading" });
      const params = new URLSearchParams({ latitude: String(lat), longitude: String(lng), current: "temperature_2m,relative_humidity_2m,weather_code", timezone: "auto" });
      fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: controller.signal }).then(response => { if (!response.ok) throw new Error("Weather unavailable"); return response.json(); }).then(data => { if (!data.current || !Number.isFinite(data.current.temperature_2m)) throw new Error("Incomplete weather"); if (active) setWeather({ status: "ready", current: data.current, timezone: data.timezone_abbreviation || data.timezone }); }).catch(error => { if (active && error.name !== "AbortError") setWeather({ status: "error" }); });
    };
    load(); const timer = setInterval(load, 300000);
    return () => { active = false; controller?.abort(); clearInterval(timer); };
  }, [lat, lng]);
  const area = records.fields.reduce((sum, field) => sum + (Number(field.area_m2) || 0), 0);
  const activeCrops = records.crops.filter(crop => crop.status === "Planted");
  const recentOrders = [...market.orders].sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
  return <div className="space-y-6">
    <PageHeader title={t("farmerDashboard.title")} description={t("farmerDashboard.description")} breadcrumbs={[{ label: "Home", href: "/" }, { label: t("farmerDashboard.title") }]} actions={records.fields.length > 0 && <Select value={selected?.id || ""} onChange={event => setSelectedId(event.target.value)} aria-label="Select field for weather" className="h-10 w-60">{records.fields.map(field => <option key={field.id} value={field.id}>{field.name}</option>)}</Select>}/>
    {records.status === "error" && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">Farm records unavailable: {records.message}</p>}
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard label={t("farmerDashboard.area")} value={records.status === "ready" ? `${(area / 4046.8564224).toFixed(2)} acres` : records.status === "loading" ? "Loading..." : "Unavailable"} hint={records.status === "ready" ? `${records.fields.length} saved fields` : "Saved fields"} icon={MapPin}/>
      <StatCard label={t("farmerDashboard.weather")} value={weather.status === "ready" ? `${weather.current.temperature_2m.toFixed(1)}°C` : weather.status === "loading" ? "Loading..." : "Unavailable"} hint={weather.status === "ready" ? `${selected.name} · ${weatherDescription(weather.current.weather_code)}` : weather.status === "loading" ? "Loading weather" : selected ? "Weather service unavailable" : "Add a field for local weather"} icon={CloudSun}/>
      <StatCard label={t("farmerDashboard.crops")} value={records.status === "ready" ? activeCrops.length : "—"} hint={t("farmerDashboard.cropHint")} icon={Sprout}/>
      <StatCard label={t("farmerDashboard.orders")} value={market.loading ? "..." : market.ordersError ? "—" : market.orders.filter(order => ["requested", "confirmed", "ready"].includes(order.status)).length} hint={market.ordersError ? "Orders unavailable" : "Marketplace requests"} icon={Package}/>
    </div>
    <div className="grid gap-6 lg:grid-cols-2">
      <Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle>{t("farmerDashboard.fields")}</CardTitle><Button asChild variant="ghost" size="sm"><Link href="/farms">{t("farmerDashboard.manageFields")}</Link></Button></CardHeader><CardContent className="space-y-3">
        {records.status === "loading" ? <p role="status">{t("farmerDashboard.loadingRecords")}</p> : records.status === "ready" && records.fields.length ? records.fields.map(field => <div key={field.id} className="rounded-lg border p-3"><p className="font-medium">{field.name}</p><p className="text-sm text-slate-500">{(Number(field.area_m2 || 0) / 4046.8564224).toFixed(2)} acres{field.location ? ` · ${field.location}` : ""}</p><p className="mt-1 text-sm text-slate-600">{records.crops.filter(crop => crop.land_id === field.id && crop.status === "Planted").map(crop => [crop.crop, crop.variety].filter(Boolean).join(" · ")).join(", ") || t("farmerDashboard.noCrops")}</p></div>) : records.status === "ready" ? <p className="text-sm text-slate-600">No fields saved yet. <Link className="underline" href="/farms">{t("farmerDashboard.addField")}</Link>.</p> : <p className="text-sm text-slate-600">Farm records are unavailable.</p>}
      </CardContent></Card>
      <Card><CardHeader><CardTitle>{t("farmerDashboard.actions")}</CardTitle></CardHeader><CardContent className="grid gap-2.5">
        <Button asChild variant="secondary" className="justify-start"><Link href="/farmer/plants"><Sprout className="h-4 w-4"/>{t("farmerDashboard.manageCrops")}</Link></Button>
        <Button asChild variant="outline" className="justify-start"><Link href="/weather"><CloudSun className="h-4 w-4"/>{t("farmerDashboard.forecast")}</Link></Button>
        <Button asChild variant="outline" className="justify-start"><Link href="/qr-check"><QrCode className="h-4 w-4"/>{t("farmerDashboard.qr")}</Link></Button>
        <Button asChild variant="outline" className="justify-start"><Link href="/assistant"><Bot className="h-4 w-4"/>{t("farmerDashboard.assistant")}</Link></Button>
        <p className="text-xs text-slate-500">{weather.status === "ready" ? `Weather model time: ${weather.current.time?.replace("T", " ")} ${weather.timezone || ""}. Source: Open-Meteo.` : "Weather is based on the selected field's mapped location."} Soil moisture readings are not connected.</p>
      </CardContent></Card>
    </div>
    <Suggestions />
    <div className="grid gap-6 lg:grid-cols-2">
      <Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle>{t("farmerDashboard.market")}</CardTitle><Button asChild variant="ghost" size="sm"><Link href="/marketplace">{t("farmerDashboard.catalogue")}</Link></Button></CardHeader><CardContent className="space-y-3">{market.loading ? <p role="status">Loading listings...</p> : market.listingsError ? <p role="alert" className="text-sm text-red-700">{market.listingsError}</p> : market.listings.length ? market.listings.slice(0, 3).map(item => <div key={item.id} className="rounded-lg border p-3"><p className="text-sm font-medium">{item.crop} - {item.variety}</p><p className="mt-1 text-xs text-slate-500">{item.plant_count} recorded plants · ₹{item.price_per_plant} per plant</p></div>) : <p className="text-sm text-slate-500">No marketplace listings available.</p>}</CardContent></Card>
      <Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle>{t("farmerDashboard.recent")}</CardTitle><Button asChild variant="ghost" size="sm"><Link href="/orders">{t("farmerDashboard.allOrders")}</Link></Button></CardHeader><CardContent className="space-y-3">{market.loading ? <p role="status">Loading orders...</p> : market.ordersError ? <p role="alert" className="text-sm text-red-700">{market.ordersError}</p> : recentOrders.length ? recentOrders.slice(0, 3).map(order => <div key={order.id} className="flex items-center justify-between gap-3 rounded-lg border p-3"><div><p className="text-sm font-medium">{order.crop} - {order.variety}</p><p className="text-xs text-slate-500">{order.plants} plants · Order {order.id.slice(0, 8)}</p></div><StatusBadge label={order.status} tone={order.status === "delivered" ? "success" : "info"}/></div>) : <p className="text-sm text-slate-500">No marketplace orders yet.</p>}</CardContent></Card>
    </div>
  </div>;
}
