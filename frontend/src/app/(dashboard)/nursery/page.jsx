"use client";
import Link from "next/link";
import { Sprout, TrendingUp, AlertTriangle, Wallet, Plus, QrCode, Box, } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, } from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { ChartCard } from "@/components/shared/chart-card";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_BATCHES, DEMO_NURSERY_SALES_CHART, DEMO_SEEDS, } from "@/features/demo/preview-data";
import { formatCurrency, formatNumber } from "@/lib/utils";
export default function NurseryOwnerDashboardPage() {
    const lowSeeds = DEMO_SEEDS.filter((s) => s.status !== "Healthy Stock");
    return (<div className="space-y-6">
      <PageHeader title="Nursery Owner Dashboard" description="Track seedling inventory, germination rates, batch mortality, revenue, and automated greenhouse health." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Nursery Dashboard" }]} actions={<div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/digital-twin">
                <Box className="h-4 w-4"/>
                Digital Twin
              </Link>
            </Button>
            <Button asChild>
              <Link href="/seedlings">
                <Plus className="h-4 w-4"/>
                New Seedling Batch
              </Link>
            </Button>
          </div>}/>

      <DemoModuleNotice moduleName="Nursery Owner Operations (Modules 5–9, 27)"/>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Available Seedlings" value={formatNumber(39250)} hint="Across 3 active batches" icon={Sprout} trend="+8.4% vs last month"/>
        <StatCard label="Avg Germination Rate" value="91.2%" hint="Target ≥ 88%" icon={TrendingUp} trend="+2.1%"/>
        <StatCard label="Mortality Rate" value="2.8%" hint="Within safe threshold" icon={AlertTriangle} trend="-0.4%"/>
        <StatCard label="Monthly Sales" value={formatCurrency(318000)} hint="Net margin 51%" icon={Wallet} trend="+14.2%"/>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard title="Nursery Revenue vs Operating Expenses" description="Monthly seedling sales performance (INR)" className="lg:col-span-2">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEMO_NURSERY_SALES_CHART}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E3"/>
                <XAxis dataKey="month" stroke="#64748B" fontSize={12}/>
                <YAxis stroke="#64748B" fontSize={12}/>
                <Tooltip />
                <Bar dataKey="revenue" name="Revenue (₹)" fill="#0A5030" radius={[6, 6, 0, 0]}/>
                <Bar dataKey="expenses" name="Expenses (₹)" fill="#94C5A8" radius={[6, 6, 0, 0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <Card>
          <CardHeader>
            <CardTitle>Seed Stock &amp; Expiry Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {lowSeeds.map((seed) => (<div key={seed.id} className="rounded-[10px] border border-[#E2E8E3] bg-[#F7F9F7] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{seed.name}</p>
                  <StatusBadge label={seed.status} tone="warning"/>
                </div>
                <p className="mt-1 text-xs text-[#64748B]">
                  {seed.quantityKg} kg left · Exp: {seed.expiryDate}
                </p>
              </div>))}
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link href="/seeds">Manage seed inventory</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Active Seedling Batches</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/seedlings">View all batches</Link>
          </Button>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {DEMO_BATCHES.map((batch) => (<div key={batch.id} className="rounded-[10px] border border-[#E2E8E3] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-[#0A5030]">
                  {batch.id}
                </span>
                <StatusBadge label={batch.grade} tone="success"/>
              </div>
              <p className="text-sm font-medium text-[#17251D]">{batch.crop}</p>
              <p className="text-xs text-[#64748B]">
                {batch.section} · {formatNumber(batch.availableCount)} available
              </p>
              <div className="flex gap-2 pt-1">
                <Button asChild size="sm" variant="secondary" className="flex-1">
                  <Link href={`/seedlings/${batch.id}/timeline`}>Timeline</Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/passport/${batch.id}`}>
                    <QrCode className="h-3.5 w-3.5"/>
                  </Link>
                </Button>
              </div>
            </div>))}
        </CardContent>
      </Card>
    </div>);
}
