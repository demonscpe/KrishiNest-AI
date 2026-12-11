"use client";
import { BarChart3, AlertTriangle, Sprout } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, } from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { ChartCard } from "@/components/shared/chart-card";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
const FORECAST_DATA = [
    { crop: "Tomato", historical: 42000, forecast: 51000 },
    { crop: "Chilli", historical: 38000, forecast: 44500 },
    { crop: "Brinjal", historical: 19000, forecast: 21500 },
    { crop: "Marigold", historical: 12000, forecast: 16500 },
];
export default function ForecastingPage() {
    return (<div className="space-y-6">
      <PageHeader title="Seasonal Demand Forecasting" description="Plan upcoming sowing volume using historical sales trends and regional Rabi/Kharif crop shifts." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Demand Forecasting" }]}/>

      <DemoModuleNotice moduleName="Nursery Demand Forecasting (Module 24)"/>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Projected Next-Season Demand" value="133,500" hint="+19% YoY" icon={BarChart3}/>
        <StatCard label="Recommended Tomato Sowing" value="52,000 trays" hint="High confidence" icon={Sprout}/>
        <StatCard label="Shortage Risk Alert" value="Chilli Teja S17" hint="Increase buffer by 15%" icon={AlertTriangle}/>
      </div>

      <ChartCard title="Historical Sales vs Forecasted Seedling Demand" description="Units in seedlings per season">
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={FORECAST_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E3"/>
              <XAxis dataKey="crop" stroke="#64748B" fontSize={12}/>
              <YAxis stroke="#64748B" fontSize={12}/>
              <Tooltip />
              <Bar dataKey="historical" name="Historical Sales" fill="#94C5A8" radius={[6, 6, 0, 0]}/>
              <Bar dataKey="forecast" name="Forecasted Demand" fill="#0A5030" radius={[6, 6, 0, 0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>);
}
