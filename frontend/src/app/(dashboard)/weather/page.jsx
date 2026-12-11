"use client";
import { CloudSun, Thermometer, Droplets, Wind } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
export default function WeatherPage() {
    return (<div className="space-y-6">
      <PageHeader title="Weather Intelligence" description="Open-Meteo hyperlocal conditions, heat stress advisories, and rainfall-adjusted irrigation guidance." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Weather" }]}/>

      <DemoModuleNotice moduleName="Weather Intelligence — Open-Meteo (Module 17)"/>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Current Temp" value="29.4°C" hint="Feels like 31°C" icon={Thermometer}/>
        <StatCard label="Relative Humidity" value="61%" hint="Low fungal risk" icon={Droplets}/>
        <StatCard label="Wind Speed" value="11 km/h" hint="ESE gentle breeze" icon={Wind}/>
        <StatCard label="Rain Probability" value="10%" hint="0.0 mm expected" icon={CloudSun}/>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Nursery &amp; Transplant Advisory</CardTitle>
          <StatusBadge label="Favorable Window" tone="success"/>
        </CardHeader>
        <CardContent className="text-sm text-[#17251D]">
          Mild afternoon peak (31°C) and dry evening forecast make today suitable for
          transplanting hardened Tomato and Chilli seedlings after 16:00 hrs.
        </CardContent>
      </Card>
    </div>);
}
