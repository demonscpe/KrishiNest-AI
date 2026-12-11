"use client";
import { FlaskConical } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { FileUploader } from "@/components/shared/file-uploader";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
const FERTILIZERS = [
    {
        name: "WSF NPK 19:19:19 (Foliar / Drip)",
        stock: "42 kg",
        dosage: "3–5 g / litre via drip fertigation during vegetative stage",
        status: "In Stock",
    },
    {
        name: "Calcium Nitrate (15.5-0-0 + 18.5 Ca)",
        stock: "18 kg",
        dosage: "2 g / litre for stem sturdiness prior to hardening",
        status: "In Stock",
    },
];
export default function FertilizersPage() {
    return (<div className="space-y-6">
      <PageHeader title="Fertilizer Management & Label Scan" description="Track nutrient inventory, validated dosage guidelines, and upload product label images." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Fertilizers" }]}/>

      <DemoModuleNotice moduleName="Fertilizer Catalogue & Dosage (Module 15)"/>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          {FERTILIZERS.map((f) => (<Card key={f.name}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <FlaskConical className="h-4 w-4 text-[#0A5030]"/>
                  {f.name}
                </CardTitle>
                <StatusBadge label={f.status} tone="success"/>
              </CardHeader>
              <CardContent className="space-y-1 text-sm">
                <p className="text-xs text-[#64748B]">Stock: {f.stock}</p>
                <p className="text-[#17251D]">{f.dosage}</p>
              </CardContent>
            </Card>))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Upload Fertilizer Label Image</CardTitle>
          </CardHeader>
          <CardContent>
            <FileUploader bucket="fertilizer-images" label="Upload nutrient bag or bottle label"/>
          </CardContent>
        </Card>
      </div>
    </div>);
}
