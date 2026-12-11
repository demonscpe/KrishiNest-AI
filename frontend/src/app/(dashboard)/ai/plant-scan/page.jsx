"use client";
import { useState } from "react";
import { ScanLine, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { FileUploader } from "@/components/shared/file-uploader";
import { AIResultCard } from "@/components/shared/ai-result-card";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
export default function PlantScanPage() {
    const [scanType, setScanType] = useState("disease");
    const [uploadedFile, setUploadedFile] = useState(null);
    const [analysed, setAnalysed] = useState(false);
    return (<div className="space-y-6">
      <PageHeader title="AI Plant, Disease & Pest Scan" description="Upload a clear leaf or stem photo into private Supabase Storage and review structured diagnostic results." breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "AI Plant Scan" },
        ]}/>

      <DemoModuleNotice moduleName="Plant Identification & Disease Detection (Module 10)" backendStatus="Image upload uses live FastAPI /api/v1/files/upload-sessions (disease-scans bucket); AI inference output below is preview data until Module 10 backend is deployed."/>

      <Tabs value={scanType} onValueChange={setScanType}>
        <TabsList>
          <TabsTrigger value="disease">Disease Detection</TabsTrigger>
          <TabsTrigger value="plant">Plant Identification</TabsTrigger>
          <TabsTrigger value="pest">Pest Detection</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ScanLine className="h-5 w-5 text-[#0A5030]"/>
              Submit Leaf or Plant Image
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FileUploader bucket="disease-scans" label={`Upload image for ${scanType} analysis`} onUploaded={(file) => {
            setUploadedFile(file);
        }}/>

            {uploadedFile && (<p className="text-xs text-[#0A5030]">
                File ready: <code className="font-mono">{uploadedFile.file_id}</code>
              </p>)}

            <Button onClick={() => setAnalysed(true)} className="w-full">
              <Sparkles className="h-4 w-4"/>
              Run Preview Assessment ({scanType})
            </Button>
          </CardContent>
        </Card>

        {analysed ? (<AIResultCard title={scanType === "pest"
                ? "Pest Symptom Screening"
                : scanType === "plant"
                    ? "Plant Species Identification"
                    : "Foliar Disease Screening"} label={scanType === "pest"
                ? "Sap-sucking thrips curling pattern (Preview)"
                : scanType === "plant"
                    ? "Solanum lycopersicum — Tomato seedling (Preview)"
                    : "Early Blight-like concentric lesions (Preview)"} confidence="Moderate Match (Preview)" uncertaintyNote="AI vision screenings are advisory only and never replace lab testing or exact soil NPK diagnostics. Consult an Agriculture Expert before applying chemical treatments." evidence={[
                "Dark necrotic spots with faint chlorotic halo on lower leaves.",
                "No severe stem girdling visible in sample framing.",
                "Recommended verification: capture underside of 3 leaves in daylight.",
            ]} guidance="Isolate affected trays, reduce overhead misting during evening hours, and submit to the Agriculture Expert review queue if lesions expand within 48 hours." modelSource="Preview Pipeline · OpenRouter Vision + RAG (Pending Module 10)"/>) : (<Card className="flex items-center justify-center p-10 text-center">
            <div className="space-y-2 max-w-sm">
              <Sparkles className="mx-auto h-8 w-8 text-[#0A5030]"/>
              <h3 className="text-base font-medium">Awaiting sample image</h3>
              <p className="text-sm text-[#64748B]">
                Upload a plant image via FastAPI storage or trigger a preview assessment to
                inspect the diagnostic card format.
              </p>
            </div>
          </Card>)}
      </div>
    </div>);
}
