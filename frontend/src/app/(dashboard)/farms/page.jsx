"use client";
import { MapPin, Droplets, Layers } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
const DEMO_FARMS = [
    {
        id: "farm-1",
        name: "Plot A — Guntur East",
        areaAcres: 4.2,
        coordinates: "16.3102° N, 80.4491° E",
        waterSource: "Borewell + Drip Network",
        soilClass: "Black Cotton Clay-Loam",
        lastCrop: "Chilli",
    },
    {
        id: "farm-2",
        name: "Plot B — Tenali Canal",
        areaAcres: 2.8,
        coordinates: "16.2428° N, 80.6400° E",
        waterSource: "Canal Lift + Sprinkler",
        soilClass: "Alluvial Loam",
        lastCrop: "Tomato",
    },
];
export default function FarmsPage() {
    return (<div className="space-y-6">
      <PageHeader title="My Farms & Land Boundaries" description="Register agricultural land parcels, GPS boundary coordinates, water sources, and soil history." breadcrumbs={[{ label: "Home", href: "/" }, { label: "My Farms" }]}/>

      <DemoModuleNotice moduleName="Land Management (Module 13)"/>

      <div className="grid gap-4 md:grid-cols-2">
        {DEMO_FARMS.map((farm) => (<Card key={farm.id}>
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle>{farm.name}</CardTitle>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#64748B]">
                  <MapPin className="h-3.5 w-3.5 text-[#0A5030]"/>
                  {farm.coordinates}
                </p>
              </div>
              <Badge>{farm.areaAcres} Acres</Badge>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <Droplets className="h-4 w-4 text-[#0A5030]"/>
                <span>Water Source: {farm.waterSource}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <Layers className="h-4 w-4 text-[#0A5030]"/>
                <span>Soil Class: {farm.soilClass} · Previous crop: {farm.lastCrop}</span>
              </div>
            </CardContent>
          </Card>))}
      </div>
    </div>);
}
