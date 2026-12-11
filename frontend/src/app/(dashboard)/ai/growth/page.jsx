"use client";
import { useState } from "react";
import { TrendingUp, Sprout, AlertTriangle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, } from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { ChartCard } from "@/components/shared/chart-card";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Select } from "@/components/ui/select";
import { DEMO_BATCHES, DEMO_GROWTH_CHART } from "@/features/demo/preview-data";
export default function GrowthPredictionPage() {
    const [selectedBatch, setSelectedBatch] = useState(DEMO_BATCHES[0].id);
    return (<div className="space-y-6">
      <PageHeader title="Growth & Germination Prediction" description="Compare observed seedling development with ML/rule-based growth horizons and mortality risk." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Growth Prediction" }]} actions={<Select value={selectedBatch} onChange={(e) => setSelectedBatch(e.target.value)} className="h-10 w-64" aria-label="Select seedling batch">
            {DEMO_BATCHES.map((b) => (<option key={b.id} value={b.id}>
                {b.id} · {b.crop}
              </option>))}
          </Select>}/>

      <DemoModuleNotice moduleName="Growth & Mortality Predictions (Module 12)"/>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Germination Probability" value="92.4%" hint="Data sufficiency: Good (24 days)" icon={Sprout}/>
        <StatCard label="Predicted Day-28 Height" value="15.8 cm" hint="±1.1 cm uncertainty band" icon={TrendingUp}/>
        <StatCard label="Mortality Risk" value="Low (2.8%)" hint="Polyhouse humidity steady" icon={AlertTriangle}/>
      </div>

      <ChartCard title={`Observed vs Predicted Growth — ${selectedBatch}`} description="Dashed line denotes forecast horizon; solid line denotes recorded measurements" action={<StatusBadge label="Rule + Regression Preview" tone="info"/>}>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={DEMO_GROWTH_CHART}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E3"/>
              <XAxis dataKey="day" stroke="#64748B" fontSize={12}/>
              <YAxis stroke="#64748B" fontSize={12}/>
              <Tooltip />
              <Line type="monotone" dataKey="observedCm" name="Observed Height (cm)" stroke="#0A5030" strokeWidth={2.5}/>
              <Line type="monotone" dataKey="predictedCm" name="Predicted Height (cm)" stroke="#12633E" strokeDasharray="5 5" strokeWidth={2}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>);
}
