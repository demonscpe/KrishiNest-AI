"use client";
import { useState } from "react";
import { ShieldAlert, CheckCircle2, Volume2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { FileUploader } from "@/components/shared/file-uploader";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
const INITIAL_EVENTS = [
    {
        id: "int-1",
        camera: "CAM-04 · North Perimeter",
        animal: "Wild Boar (Sus scrofa)",
        severity: "High",
        time: "Today · 05:18 AM",
        acknowledged: false,
    },
    {
        id: "int-2",
        camera: "CAM-02 · East Gate",
        animal: "Stray Cattle",
        severity: "Medium",
        time: "Yesterday · 07:42 PM",
        acknowledged: true,
    },
];
export default function CropProtectionPage() {
    const [events, setEvents] = useState(INITIAL_EVENTS);
    const acknowledge = (id) => {
        setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, acknowledged: true } : e)));
    };
    return (<div className="space-y-6">
      <PageHeader title="IoT Crop Protection & Animal Intrusion" description="Review edge camera animal detections, intrusion severity, safe acoustic deterrent logs, and evidence uploads." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Crop Protection" }]}/>

      <DemoModuleNotice moduleName="Animal Intrusion Detection (Module 20)" backendStatus="Evidence frames store in animal-detections bucket via FastAPI; hardware deterrent actions remain safe non-harmful alerts only."/>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          {events.map((ev) => (<Card key={ev.id}>
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <div>
                  <p className="text-xs text-[#64748B]">{ev.camera}</p>
                  <CardTitle className="mt-1 flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-[#B42318]"/>
                    {ev.animal}
                  </CardTitle>
                </div>
                <StatusBadge label={ev.acknowledged ? "Acknowledged" : `${ev.severity} Alert`} tone={ev.acknowledged ? "success" : "danger"}/>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#64748B]">{ev.time}</span>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <Volume2 className="h-3.5 w-3.5"/>
                    Safe Acoustic Chime
                  </Button>
                  {!ev.acknowledged && (<Button size="sm" onClick={() => acknowledge(ev.id)}>
                      <CheckCircle2 className="h-3.5 w-3.5"/>
                      Acknowledge
                    </Button>)}
                </div>
              </CardContent>
            </Card>))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Upload Intrusion Evidence Frame</CardTitle>
          </CardHeader>
          <CardContent>
            <FileUploader bucket="animal-detections" label="Upload animal detection image"/>
          </CardContent>
        </Card>
      </div>
    </div>);
}
