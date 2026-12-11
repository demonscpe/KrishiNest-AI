"use client";
import { useState } from "react";
import { Layers } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { FileUploader } from "@/components/shared/file-uploader";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
export default function SoilPage() {
    const [ph, setPh] = useState("6.8");
    const [nVal, setNVal] = useState("245");
    const [pVal, setPVal] = useState("38");
    const [kVal, setKVal] = useState("210");
    const [savedNotice, setSavedNotice] = useState(false);
    return (<div className="space-y-6">
      <PageHeader title="Soil Management & Lab Reports" description="Record measured soil test parameters (NPK, pH, EC) and upload official soil laboratory PDFs." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Soil" }]}/>

      <DemoModuleNotice moduleName="Soil Records & Lab Reports (Module 13)" backendStatus="Lab report files upload directly via FastAPI (soil-reports bucket). Exact NPK and pH values are strictly measured inputs — never inferred from photos."/>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-[#0A5030]"/>
              Measured Soil Lab Values
            </CardTitle>
            <CardDescription>
              Enter values printed on your Soil Health Card or accredited laboratory report.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="soil-ph">Soil pH</Label>
                <Input id="soil-ph" value={ph} onChange={(e) => setPh(e.target.value)}/>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="soil-n">Nitrogen (kg/ha)</Label>
                <Input id="soil-n" value={nVal} onChange={(e) => setNVal(e.target.value)}/>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="soil-p">Phosphorus (kg/ha)</Label>
                <Input id="soil-p" value={pVal} onChange={(e) => setPVal(e.target.value)}/>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="soil-k">Potassium (kg/ha)</Label>
                <Input id="soil-k" value={kVal} onChange={(e) => setKVal(e.target.value)}/>
              </div>
            </div>

            <Button onClick={() => setSavedNotice(true)}>
              Save Measured Soil Entry (Preview)
            </Button>

            {savedNotice && (<p className="text-xs text-[#0A5030]">
                Preview entry recorded: pH {ph} · N {nVal} · P {pVal} · K {kVal} kg/ha.
              </p>)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upload Soil Test Report (PDF / Image)</CardTitle>
            <CardDescription>
              Stored securely in private <code>soil-reports</code> Supabase bucket.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FileUploader bucket="soil-reports" accept="application/pdf,image/jpeg,image/png" label="Upload Soil Health Card or Lab PDF"/>
          </CardContent>
        </Card>
      </div>
    </div>);
}
