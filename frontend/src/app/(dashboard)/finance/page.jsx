"use client";
import { Wallet, TrendingUp, Sprout } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, } from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { ChartCard } from "@/components/shared/chart-card";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { DEMO_NURSERY_SALES_CHART } from "@/features/demo/preview-data";
import { formatCurrency } from "@/lib/utils";
export default function FinancePage() {
    return (<div className="space-y-6">
      <PageHeader title="Nursery Finance & Unit Economics" description="Monitor revenue, seed & labour expenses, net profit, and cost per seedling." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Finance" }]}/>

      <DemoModuleNotice moduleName="Nursery Financial Tracking (Module 27)"/>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="6-Month Revenue" value={formatCurrency(1568000)} hint="285,000 seedlings sold" icon={Wallet} trend="+16.4%"/>
        <StatCard label="Operating Expenses" value={formatCurrency(829000)} hint="Seeds, coco-peat, power, labour" icon={TrendingUp}/>
        <StatCard label="Avg Cost / Seedling" value="₹2.91" hint="Avg selling price ₹5.50" icon={Sprout}/>
      </div>

      <ChartCard title="Revenue vs Expenses Trend" description="6-month nursery financial performance (INR)">
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={DEMO_NURSERY_SALES_CHART}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E3"/>
              <XAxis dataKey="month" stroke="#64748B" fontSize={12}/>
              <YAxis stroke="#64748B" fontSize={12}/>
              <Tooltip />
              <Area type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#0A5030" fill="#DCEEE3" strokeWidth={2}/>
              <Area type="monotone" dataKey="expenses" name="Expenses (₹)" stroke="#64748B" fill="#F7F9F7" strokeWidth={2}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>);
}
