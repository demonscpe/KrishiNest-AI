"use client";
import { useState } from "react";
import { Award } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { FileUploader } from "@/components/shared/file-uploader";
import { AIResultCard } from "@/components/shared/ai-result-card";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { DEMO_BATCHES } from "@/features/demo/preview-data";
export default function QualityAssessmentPage() {
    const [batchId, setBatchId] = useState(DEMO_BATCHES[0].id);
    const [heightCm, setHeightCm] = useState("13.5");
    const [leafCount, setLeafCount] = useState("6");
    const [submitted, setSubmitted] = useState(false);
    return (<div className="space-y-6">
      <PageHeader title="AI Seedling Quality Assessment" description="Combine measured seedling traits with tray photography to produce internal A/B/C grading for expert review." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Quality Assessment" }]}/>

      <DemoModuleNotice moduleName="Seedling Quality Assessment (Module 11)"/>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-[#0A5030]"/>
              New Batch Quality Check
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="batch-select">Seedling Batch</Label>
              <Select id="batch-select" value={batchId} onChange={(e) => setBatchId(e.target.value)}>
                {DEMO_BATCHES.map((b) => (<option key={b.id} value={b.id}>
                    {b.id} — {b.crop}
                  </option>))}
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="height-cm">Measured Height (cm)</Label>
                <Input id="height-cm" type="number" step="0.1" value={heightCm} onChange={(e) => setHeightCm(e.target.value)}/>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="leaf-count">True Leaf Count</Label>
                <Input id="leaf-count" type="number" value={leafCount} onChange={(e) => setLeafCount(e.target.value)}/>
              </div>
            </div>

            <FileUploader bucket="quality-assessments" label="Upload seedling tray photograph"/>

            <Button onClick={() => setSubmitted(true)} className="w-full">
              Calculate Internal Quality Grade
            </Button>
          </CardContent>
        </Card>

        {submitted ? (<AIResultCard title={`Quality Report — ${batchId}`} label="Internal Grade A · Health Score 91 / 100" confidence="Measured + Visual Criteria" uncertaintyNote="Internal nursery grading only — does not represent government seed certification. Exact dimensions require manual ruler/caliper entry above." evidence={[
                `Measured shoot height ${heightCm} cm meets transplanting window (12–16 cm).`,
                `Measured ${leafCount} true leaves with uniform canopy density.`,
                "No damping-off or severe wilt observed in uploaded tray framing.",
            ]} guidance="Batch is ready for hardening and QR passport dispatch. Flagged for optional Agriculture Expert sign-off." modelSource="Rule + CV Quality Scorer (Preview)"/>) : (<Card className="flex items-center justify-center p-10 text-center">
            <p className="text-sm text-[#64748B]">
              Enter measured height and leaf count, optionally attach a photo, and
              compute an internal quality grade.
            </p>
          </Card>)}
      </div>
    </div>);
}
