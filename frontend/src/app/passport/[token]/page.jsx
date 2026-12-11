"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { ShieldCheck, AlertTriangle, ArrowLeft } from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { SiteFooter } from "@/components/layout/site-footer";
import { Timeline } from "@/components/shared/timeline";
import { StatusBadge } from "@/components/shared/status-badge";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DEMO_BATCHES, DEMO_TIMELINE } from "@/features/demo/preview-data";

export default function PublicPassportPage({ params }) {
  const { token } = use(params);
  const decodedToken = decodeURIComponent(token);
  const batch = DEMO_BATCHES.find((b) => b.id === decodedToken);
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [qrLoading, setQrLoading] = useState(true);

  useEffect(() => {
    setQrLoading(true);
    const url = `${window.location.origin}/passport/${encodeURIComponent(decodedToken)}`;
    QRCode.toDataURL(url, {
      width: 180,
      margin: 1,
      color: { dark: "#0A5030", light: "#FFFFFF" },
    })
      .then((res) => setQrDataUrl(res))
      .catch(() => setQrDataUrl(null))
      .finally(() => setQrLoading(false));
  }, [decodedToken]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F7]">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/verify"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#0A5030] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to QR Checker
          </Link>
        </div>

        <DemoModuleNotice
          moduleName="Public Digital Plant Passport"
          backendStatus="Exposes approved non-PII batch metadata only; private farmer details are never exposed on public passport routes."
        />

        {!batch ? (
          <Card className="border-red-200 bg-red-50/40">
            <CardContent className="flex flex-col items-center py-12 text-center">
              <AlertTriangle className="h-10 w-10 text-[#B42318]" />
              <h1 className="mt-3 text-xl font-bold text-[#17251D]">
                Unregistered or Revoked QR Token
              </h1>
              <p className="mt-1 max-w-md text-sm text-[#64748B]">
                No verified seedling passport matches token{" "}
                <code className="font-mono text-[#17251D]">{decodedToken}</code>. Try{" "}
                <Link href="/passport/NAI-TOM-2026-0041" className="underline text-[#0A5030]">
                  NAI-TOM-2026-0041
                </Link>
                .
              </p>
              <Button asChild className="mt-4">
                <Link href="/verify">Scan another code</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardContent className="flex flex-col gap-5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge label="Verified Batch" tone="success" />
                    <StatusBadge label={batch.grade} tone="info" />
                  </div>
                  <h1 className="text-2xl font-bold text-[#17251D]">{batch.crop}</h1>
                  <div className="grid gap-1 text-sm text-[#64748B]">
                    <p>
                      Passport ID:{" "}
                      <strong className="font-mono font-medium text-[#17251D]">
                        {batch.id}
                      </strong>
                    </p>
                    <p>
                      Origin Nursery:{" "}
                      <strong className="font-medium text-[#17251D]">
                        {batch.nursery}
                      </strong>
                    </p>
                    <p>
                      Age &amp; Stage:{" "}
                      <strong className="font-medium text-[#17251D]">
                        {batch.ageDays} days · {batch.stage}
                      </strong>
                    </p>
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0A5030] pt-1">
                      <ShieldCheck className="h-4 w-4" />
                      Traceable from certified seed lot to nursery hardening
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-center rounded-[12px] border border-[#E2E8E3] bg-white p-3 shrink-0">
                  {qrLoading ? (
                    <Skeleton className="h-36 w-36 rounded-[8px]" />
                  ) : qrDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrDataUrl}
                      alt={`QR code for ${batch.id}`}
                      className="h-36 w-36"
                    />
                  ) : null}
                  <span className="mt-1 font-mono text-[11px] font-medium text-[#64748B]">
                    {batch.id}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Public Growth &amp; Care Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <Timeline entries={DEMO_TIMELINE} />
              </CardContent>
            </Card>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
