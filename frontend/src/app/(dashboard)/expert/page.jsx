"use client";
import { useState } from "react";
import { Stethoscope, CheckCircle2, XCircle, BookOpen } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
const INITIAL_QUEUE = [
    {
        id: "REV-401",
        type: "Seedling Quality Assessment",
        subject: "NAI-TOM-2026-0041 (Arka Rakshak Tomato)",
        aiDraft: "Suggested Grade A (Score 91/100); minor lower-leaf chlorosis on 2% trays.",
        status: "Pending Review",
    },
    {
        id: "REV-402",
        type: "Disease Scan Escalation",
        subject: "Chilli Plot B — Possible Early Cercospora Leaf Spot",
        aiDraft: "Moderate visual match; expert confirmation required before fungicide dosage.",
        status: "Pending Review",
    },
];
export default function ExpertDashboardPage() {
    const [queue, setQueue] = useState(INITIAL_QUEUE);
    const updateDecision = (id, status) => {
        setQueue((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
    };
    return (<div className="space-y-6">
      <PageHeader title="Agriculture Expert Review Queue" description="Verify AI plant disease assessments, approve seedling quality reports, and ground agronomy guidance." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Expert Review" }]}/>

      <DemoModuleNotice moduleName="Expert Verification Workflow (Modules 10, 11, 25)"/>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Pending Reviews" value={queue.filter((q) => q.status === "Pending Review").length} icon={Stethoscope}/>
        <StatCard label="Verified This Week" value={18} icon={CheckCircle2}/>
        <StatCard label="RAG Knowledge Docs" value={42} icon={BookOpen}/>
      </div>

      <div className="space-y-4">
        {queue.map((item) => (<Card key={item.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#0A5030]">{item.type}</p>
                <CardTitle className="mt-1">{item.subject}</CardTitle>
              </div>
              <StatusBadge label={item.status} tone={item.status === "Approved"
                ? "success"
                : item.status === "Revision Requested"
                    ? "danger"
                    : "warning"}/>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="rounded-[10px] border border-[#E2E8E3] bg-[#F7F9F7] p-3 text-sm text-[#17251D]">
                {item.aiDraft}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => updateDecision(item.id, "Approved")}>
                  <CheckCircle2 className="h-4 w-4"/>
                  Approve guidance
                </Button>
                <Button size="sm" variant="outline" onClick={() => updateDecision(item.id, "Revision Requested")}>
                  <XCircle className="h-4 w-4"/>
                  Request revision
                </Button>
              </div>
            </CardContent>
          </Card>))}
      </div>
    </div>);
}
