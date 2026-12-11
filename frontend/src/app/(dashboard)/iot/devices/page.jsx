"use client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, } from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { ChartCard } from "@/components/shared/chart-card";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { DeviceStatusBadge, CommandStatusBadge } from "@/components/shared/device-status";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_IOT_TELEMETRY } from "@/features/demo/preview-data";
const DEVICES = [
    {
        id: "ESP32-NUR-01",
        site: "Polyhouse B2",
        type: "Climate & Moisture Node",
        online: true,
        simulated: true,
        lastHeartbeat: "18 seconds ago",
        lastCommand: "acknowledged",
    },
    {
        id: "ESP32-CAM-04",
        site: "North Perimeter Fence",
        type: "Crop Protection Camera",
        online: true,
        simulated: true,
        lastHeartbeat: "42 seconds ago",
        lastCommand: "acknowledged",
    },
    {
        id: "PUMP-CTRL-02",
        site: "Shade-Net A1",
        type: "Solenoid Valve Relay",
        online: false,
        simulated: true,
        lastHeartbeat: "19 minutes ago",
        lastCommand: "timed_out",
    },
];
export default function IoTDevicesPage() {
    return (<div className="space-y-6">
      <PageHeader title="IoT Devices & Telemetry" description="Monitor ESP32 sensor nodes, connection heartbeats, command acknowledgements, and live/simulated telemetry labels." breadcrumbs={[{ label: "Home", href: "/" }, { label: "IoT Devices" }]}/>

      <DemoModuleNotice moduleName="IoT Device Fleet & MQTT Telemetry (Module 19)"/>

      <div className="grid gap-4 md:grid-cols-3">
        {DEVICES.map((d) => (<Card key={d.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-[#0A5030]">
                  {d.id}
                </span>
                <CommandStatusBadge status={d.lastCommand}/>
              </div>
              <CardTitle className="mt-2">{d.type}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <p className="text-[#64748B]">
                {d.site} · Last heartbeat: {d.lastHeartbeat}
              </p>
              <DeviceStatusBadge online={d.online} simulated={d.simulated}/>
            </CardContent>
          </Card>))}
      </div>

      <ChartCard title="Sensor Telemetry Stream (Temperature & Humidity)" description="Simulated telemetry feed until Mosquitto MQTT broker is connected">
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={DEMO_IOT_TELEMETRY}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E3"/>
              <XAxis dataKey="time" stroke="#64748B" fontSize={12}/>
              <YAxis stroke="#64748B" fontSize={12}/>
              <Tooltip />
              <Line type="monotone" dataKey="tempC" name="Temp °C" stroke="#0A5030" strokeWidth={2.5}/>
              <Line type="monotone" dataKey="humidity" name="Humidity %" stroke="#64748B" strokeWidth={2}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>);
}
