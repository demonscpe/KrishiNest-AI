"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, Users, Warehouse, Cpu, Activity } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable } from "@/components/shared/data-table";
import { DashboardSkeleton } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const DEMO_AUDITS = [
  {
    id: "aud-1",
    actor: "super_admin@krishinest.ai",
    action: "nursery.verified",
    target: "GreenValley Precision Nursery",
    timestamp: "2026-12-09 09:42 UTC",
  },
  {
    id: "aud-2",
    actor: "owner@greenvalley.in",
    action: "qr_passport.issued",
    target: "NAI-TOM-2026-0041",
    timestamp: "2026-12-08 16:15 UTC",
  },
  {
    id: "aud-3",
    actor: "farmer@krishinest.ai",
    action: "user.profile_updated",
    target: "preferred_language -> te",
    timestamp: "2026-12-08 11:04 UTC",
  },
];

export default function AdminDashboardPage() {
  const [pendingNurseryApproved, setPendingNurseryApproved] = useState(false);

  const { data: health, isLoading } = useQuery({
    queryKey: ["admin-health"],
    queryFn: ({ signal }) => apiClient.healthReady(signal),
    retry: 0,
  });

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const columns = [
    { key: "actor", header: "Actor", cell: (r) => r.actor },
    {
      key: "action",
      header: "Action",
      cell: (r) => <span className="font-mono text-xs">{r.action}</span>,
    },
    { key: "target", header: "Target", cell: (r) => r.target },
    { key: "timestamp", header: "Timestamp", cell: (r) => r.timestamp },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Admin Console"
        description="System readiness, nursery verification queue, device fleet status, and immutable audit logs."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Admin Console" }]}
      />

      <DemoModuleNotice
        moduleName="Admin Governance (Modules 4, 29)"
        backendStatus="Health readiness below is live from FastAPI /health/ready; user/nursery moderation tables await Module 29 backend routes."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="FastAPI Status"
          value={health?.status ?? "Offline"}
          hint={`Firebase: ${health?.integrations.firebase ?? "unknown"}`}
          icon={Activity}
        />
        <StatCard
          label="Supabase Storage"
          value={health?.integrations.supabase_storage ?? "unknown"}
          hint="Object storage only"
          icon={ShieldCheck}
        />
        <StatCard label="Active Nurseries" value={3} hint="1 awaiting approval" icon={Warehouse} />
        <StatCard label="Registered Users" value={148} hint="5 RBAC roles" icon={Users} />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-[#0A5030]" />
            Nursery Verification Queue
          </CardTitle>
          <StatusBadge
            label={pendingNurseryApproved ? "Approved" : "Pending Verification"}
            tone={pendingNurseryApproved ? "success" : "warning"}
          />
        </CardHeader>
        <CardContent className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium">Deccan Drip &amp; Rootstock — Warangal</p>
            <p className="text-xs text-[#64748B]">
              Capacity 95,000 · Shade-Net + Open Hardening · Submitted 2026-12-07
            </p>
          </div>
          <Button
            size="sm"
            variant={pendingNurseryApproved ? "outline" : "default"}
            onClick={() => setPendingNurseryApproved((v) => !v)}
          >
            {pendingNurseryApproved ? "Revert to pending" : "Approve nursery"}
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-lg font-medium text-[#17251D]">Recent Audit Trail</h2>
        <DataTable
          data={DEMO_AUDITS}
          columns={columns}
          keyExtractor={(r) => r.id}
        />
      </div>
    </div>
  );
}
