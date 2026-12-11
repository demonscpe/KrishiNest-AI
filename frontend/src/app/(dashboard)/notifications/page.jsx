"use client";
import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
const INITIAL_ALERTS = [
    {
        id: "n-1",
        title: "Wildlife perimeter alert — CAM-04",
        source: "IoT Crop Protection",
        time: "Today · 05:18 AM",
        severity: "High",
        read: false,
    },
    {
        id: "n-2",
        title: "Teja S17 Chilli seed stock below 4 kg",
        source: "Seed Inventory",
        time: "Yesterday · 04:10 PM",
        severity: "Warning",
        read: false,
    },
    {
        id: "n-3",
        title: "Order ORD-2026-904 ready for nursery pickup",
        source: "Marketplace",
        time: "Yesterday · 11:25 AM",
        severity: "Info",
        read: true,
    },
];
export default function NotificationsPage() {
    const [alerts, setAlerts] = useState(INITIAL_ALERTS);
    const markAllRead = () => {
        setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
    };
    return (<div className="space-y-6">
      <PageHeader title="Notifications & Alert History" description="Track real-time farm, nursery, IoT intrusion, and order updates." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Notifications" }]} actions={<Button variant="outline" size="sm" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4"/>
            Mark all read
          </Button>}/>

      <DemoModuleNotice moduleName="Notifications & FCM/WhatsApp Delivery (Module 22)"/>

      <div className="space-y-3">
        {alerts.map((alert) => (<Card key={alert.id} className={alert.read ? "opacity-80" : "border-[#0A5030]/40"}>
            <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#DCEEE3] text-[#0A5030]">
                  <Bell className="h-4 w-4"/>
                </div>
                <div>
                  <p className="text-sm font-medium text-[#17251D]">{alert.title}</p>
                  <p className="text-xs text-[#64748B]">
                    {alert.source} · {alert.time}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={alert.severity} tone={alert.severity === "High"
                ? "danger"
                : alert.severity === "Warning"
                    ? "warning"
                    : "info"}/>
                {!alert.read && <StatusBadge label="Unread" tone="success"/>}
              </div>
            </CardContent>
          </Card>))}
      </div>
    </div>);
}
