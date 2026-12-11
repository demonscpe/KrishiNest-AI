"use client";
import { useState } from "react";
import { FileText, Download } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { FileUploader } from "@/components/shared/file-uploader";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
const REPORT_TEMPLATES = [
    {
        id: "rep-1",
        title: "Seedling Batch Survival & Germination Report",
        format: "CSV",
        description: "Batch-wise sown counts, germination percentages, and mortality totals.",
    },
    {
        id: "rep-2",
        title: "Nursery Revenue & Expense Ledger",
        format: "CSV",
        description: "Monthly revenue, seed purchase outlays, and unit seedling costs.",
    },
];
export default function ReportsPage() {
    const [downloadedId, setDownloadedId] = useState(null);
    const downloadSampleCsv = (id, title) => {
        const csv = `Report,${title}\nGenerated,${new Date().toISOString()}\nBatch,Crop,Available,Grade\nNAI-TOM-2026-0041,Tomato Arka Rakshak,12800,Grade A\nNAI-CHL-2026-0088,Chilli Teja S17,18500,Grade A\n`;
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${id}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        setDownloadedId(id);
    };
    return (<div className="space-y-6">
      <PageHeader title="Reports & Export Archive" description="Generate authorized CSV/PDF reports and archive generated documents in Supabase Storage." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Reports" }]}/>

      <DemoModuleNotice moduleName="Report Generation & Export (Module 28)"/>

      <div className="grid gap-4 md:grid-cols-2">
        {REPORT_TEMPLATES.map((rep) => (<Card key={rep.id}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#0A5030]"/>
                {rep.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="text-xs text-[#64748B]">{rep.description}</p>
              <Button size="sm" onClick={() => downloadSampleCsv(rep.id, rep.title)}>
                <Download className="h-4 w-4"/>
                Export Preview {rep.format}
              </Button>
              {downloadedId === rep.id && (<p className="text-xs text-[#0A5030]">CSV downloaded.</p>)}
            </CardContent>
          </Card>))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Archive Report to Supabase Storage</CardTitle>
        </CardHeader>
        <CardContent>
          <FileUploader bucket="generated-reports" accept="application/pdf,text/csv" label="Upload PDF or CSV report"/>
        </CardContent>
      </Card>
    </div>);
}
