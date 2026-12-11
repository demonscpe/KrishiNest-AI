"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { QrCode, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { QRScanner } from "@/components/shared/qr-scanner";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_BATCHES } from "@/features/demo/preview-data";
export default function QRCheckPage() {
    const router = useRouter();
    const [lastChecked, setLastChecked] = useState(null);
    const handleVerify = (token) => {
        setLastChecked(token);
        router.push(`/passport/${encodeURIComponent(token)}`);
    };
    return (<div className="space-y-6">
      <PageHeader title="Digital Plant QR Checking" description="Scan a seedling tray QR code or enter an opaque passport token to verify origin, quality grade, and growth timeline." breadcrumbs={[{ label: "Home", href: "/" }, { label: "QR Passport Check" }]}/>

      <DemoModuleNotice moduleName="Digital Plant QR Checking (Module 9)"/>

      <QRScanner onVerifyToken={handleVerify} defaultToken={lastChecked ?? ""}/>

      <Card>
        <CardHeader>
          <CardTitle>Sample Registered Passports (Demo Preview)</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {DEMO_BATCHES.map((batch) => (<div key={batch.id} className="rounded-[10px] border border-[#E2E8E3] bg-[#F7F9F7] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#0A5030]">
                  <QrCode className="h-3.5 w-3.5"/>
                  {batch.id}
                </span>
                <StatusBadge label={batch.grade} tone="success"/>
              </div>
              <p className="text-sm font-medium">{batch.crop}</p>
              <p className="text-xs text-[#64748B]">
                {batch.nursery} · {batch.ageDays} days old
              </p>
              <Button asChild size="sm" variant="outline" className="w-full bg-white">
                <Link href={`/passport/${batch.id}`}>
                  Open Public Passport
                  <ArrowRight className="h-3.5 w-3.5"/>
                </Link>
              </Button>
            </div>))}
        </CardContent>
      </Card>
    </div>);
}
