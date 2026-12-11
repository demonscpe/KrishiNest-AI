"use client";
import { useState } from "react";
import Link from "next/link";
import { MapPin, CloudSun, QrCode, ScanLine, Package, Bot, Droplets, Sprout, } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, } from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { ChartCard } from "@/components/shared/chart-card";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { DEMO_IOT_TELEMETRY, DEMO_MARKETPLACE_ITEMS, DEMO_ORDERS, } from "@/features/demo/preview-data";
export default function FarmerDashboardPage() {
    const [selectedFarm, setSelectedFarm] = useState("Plot A · Guntur East (4.2 Acres)");
    return (<div className="space-y-6">
      <PageHeader title="Farmer Dashboard" description="Monitor your farm plots, weather advisories, seedling QR provenance, and irrigation readiness." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Farmer Dashboard" }]} actions={<div className="flex flex-wrap items-center gap-2">
            <Select value={selectedFarm} onChange={(e) => setSelectedFarm(e.target.value)} aria-label="Select farm" className="w-60 h-10">
              <option>Plot A · Guntur East (4.2 Acres)</option>
              <option>Plot B · Tenali Canal (2.8 Acres)</option>
            </Select>
            <Button asChild>
              <Link href="/ai/plant-scan">
                <ScanLine className="h-4 w-4"/>
                Scan Plant
              </Link>
            </Button>
          </div>}/>

      <DemoModuleNotice moduleName="Farmer Workspace (Modules 13–24)"/>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active Farm Area" value="7.0 Acres" hint={selectedFarm.split("·")[0]} icon={MapPin} trend="2 plots mapped"/>
        <StatCard label="Field Weather" value="29°C · Clear" hint="Humidity 61% · 0 mm rain" icon={CloudSun} trend="Good transplant window"/>
        <StatCard label="Soil Moisture (Zone 1)" value="58%" hint="Target range 50–68%" icon={Droplets} trend="Optimal"/>
        <StatCard label="Active Seedling Orders" value={DEMO_ORDERS.length} hint="1 ready for pickup" icon={Package}/>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard title="Field Moisture & Temperature (24h)" description="Simulated telemetry preview for irrigation planning" className="lg:col-span-2" action={<StatusBadge label="Simulated" tone="warning"/>}>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DEMO_IOT_TELEMETRY}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E3"/>
                <XAxis dataKey="time" stroke="#64748B" fontSize={12}/>
                <YAxis stroke="#64748B" fontSize={12}/>
                <Tooltip />
                <Area type="monotone" dataKey="moisture" name="Soil Moisture %" stroke="#0A5030" fill="#DCEEE3" strokeWidth={2}/>
                <Area type="monotone" dataKey="tempC" name="Temp °C" stroke="#12633E" fill="#F7F9F7" strokeWidth={2}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <Card>
          <CardHeader>
            <CardTitle>Quick Farmer Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2.5">
            <Button asChild variant="secondary" className="justify-start">
              <Link href="/qr-check">
                <QrCode className="h-4 w-4"/>
                Check Seedling QR Passport
              </Link>
            </Button>
            <Button asChild variant="outline" className="justify-start">
              <Link href="/ai/plant-scan">
                <ScanLine className="h-4 w-4"/>
                Diagnose Leaf Disease
              </Link>
            </Button>
            <Button asChild variant="outline" className="justify-start">
              <Link href="/crops/recommend">
                <Sprout className="h-4 w-4"/>
                Get Crop Recommendation
              </Link>
            </Button>
            <Button asChild variant="outline" className="justify-start">
              <Link href="/assistant">
                <Bot className="h-4 w-4"/>
                Ask AI in EN / తెలుగు / हिन्दी
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recommended Verified Seedlings</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link href="/marketplace">View catalogue</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {DEMO_MARKETPLACE_ITEMS.slice(0, 3).map((item) => (<div key={item.id} className="flex flex-col justify-between gap-2 rounded-[10px] border border-[#E2E8E3] p-3.5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-medium text-[#17251D]">{item.title}</p>
                  <p className="text-xs text-[#64748B]">
                    {item.nursery} · {item.grade} · {item.ageDays} days old
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-[#0A5030]">
                    ₹{item.priceInr}
                  </span>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/passport/${item.qrToken}`}>QR</Link>
                  </Button>
                </div>
              </div>))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Orders &amp; Alerts</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link href="/orders">All orders</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {DEMO_ORDERS.map((order) => (<div key={order.id} className="flex items-center justify-between gap-3 rounded-[10px] border border-[#E2E8E3] p-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{order.item}</p>
                  <p className="text-xs text-[#64748B]">
                    {order.id} · {order.date}
                  </p>
                </div>
                <StatusBadge label={order.status} tone={order.status === "Delivered" ? "success" : "info"}/>
              </div>))}
          </CardContent>
        </Card>
      </div>
    </div>);
}
