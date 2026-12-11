"use client";
import { useState } from "react";
import { Droplets, Power } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, } from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { ChartCard } from "@/components/shared/chart-card";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { CommandStatusBadge, DeviceStatusBadge } from "@/components/shared/device-status";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_IOT_TELEMETRY } from "@/features/demo/preview-data";
export default function IrrigationPage() {
    const [commandState, setCommandState] = useState("idle");
    const [confirmOpen, setConfirmOpen] = useState(false);
    const sendPumpCommand = () => {
        setConfirmOpen(false);
        setCommandState("pending");
    };
    return (<div className="space-y-6">
      <PageHeader title="Smart Irrigation & Pump Control" description="Monitor zone soil moisture, watering schedules, and acknowledged pump commands with mandatory safety confirmation." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Irrigation" }]}/>

      <DemoModuleNotice moduleName="Smart Irrigation & MQTT Commands (Module 16)" backendStatus="Pump ON state is never displayed without device acknowledgement; commands remain Pending ACK until MQTT broker confirmation arrives."/>

      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard title="Zone B2 Moisture Curve" description="24-hour substrate moisture (%)" className="lg:col-span-2" action={<DeviceStatusBadge online simulated/>}>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DEMO_IOT_TELEMETRY}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E3"/>
                <XAxis dataKey="time" stroke="#64748B" fontSize={12}/>
                <YAxis stroke="#64748B" fontSize={12}/>
                <Tooltip />
                <Area type="monotone" dataKey="moisture" name="Moisture %" stroke="#0A5030" fill="#DCEEE3" strokeWidth={2}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-[#0A5030]"/>
              Manual Override Safeguard
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="rounded-[10px] border border-[#E2E8E3] bg-[#F7F9F7] p-3 space-y-1.5">
              <p className="text-xs text-[#64748B]">Valve / Pump Status</p>
              <p className="font-medium text-[#17251D]">
                {commandState === "acknowledged"
            ? "Misting Cycle Active (10 min limit)"
            : "Standby (Pump OFF)"}
              </p>
              {commandState !== "idle" && (<CommandStatusBadge status={commandState}/>)}
            </div>

            <Button onClick={() => setConfirmOpen(true)} className="w-full" disabled={commandState === "pending"}>
              <Power className="h-4 w-4"/>
              Request 10-Min Misting Pulse
            </Button>

            <p className="text-xs text-[#64748B]">
              Safety limit: unattended continuous runs are blocked; max single override is
              10 minutes.
            </p>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog open={confirmOpen} onOpenChange={setConfirmOpen} title="Confirm irrigation command" description="Send a 10-minute misting cycle command to Polyhouse Zone B2? The UI will show Pending ACK until hardware acknowledges." confirmLabel="Dispatch Command" onConfirm={sendPumpCommand}/>
    </div>);
}
