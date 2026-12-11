"use client";
import Link from "next/link";
import { Wheat, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
const RECOMMENDATIONS = [
    {
        crop: "Tomato — Arka Rakshak F1",
        suitability: "High Fit",
        reasons: "pH 6.8 neutral clay-loam with reliable drip water matches Rabi transplant window.",
        limitations: "Monitor for early blight during high dew nights.",
        batchLink: "/marketplace",
    },
    {
        crop: "Chilli — Teja S17",
        suitability: "Good Fit",
        reasons: "Well-suited to Guntur black cotton soil and moderate potassium availability.",
        limitations: "Requires thrips scouting every 5 days post-transplant.",
        batchLink: "/marketplace",
    },
];
export default function CropRecommendPage() {
    return (<div className="space-y-6">
      <PageHeader title="AI Crop Recommendation" description="Ranked crop suggestions based on measured soil values, season, water availability, and available nursery seedlings." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Crop Recommendation" }]}/>

      <DemoModuleNotice moduleName="Crop Recommendation Engine (Module 14)"/>

      <div className="grid gap-4 md:grid-cols-2">
        {RECOMMENDATIONS.map((rec) => (<Card key={rec.crop}>
            <CardHeader className="flex flex-row items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#DCEEE3] text-[#0A5030]">
                  <Wheat className="h-4 w-4"/>
                </div>
                <CardTitle>{rec.crop}</CardTitle>
              </div>
              <StatusBadge label={rec.suitability} tone="success"/>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="text-[#17251D]">{rec.reasons}</p>
              <p className="text-xs text-[#64748B]">
                <strong>Limitations:</strong> {rec.limitations}
              </p>
              <Button asChild size="sm" variant="secondary">
                <Link href={rec.batchLink}>
                  View matching nursery seedlings
                  <ArrowRight className="h-3.5 w-3.5"/>
                </Link>
              </Button>
            </CardContent>
          </Card>))}
      </div>
    </div>);
}
