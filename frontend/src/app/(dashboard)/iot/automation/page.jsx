"use client";
import { useState } from "react";
import { Workflow } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
const INITIAL_RULES = [
    {
        id: "rule-1",
        name: "Polyhouse B2 Heat Stress Fogger",
        condition: "Temp > 33°C AND Humidity < 55%",
        action: "Run fogger for 4 minutes (cooldown 30 min)",
        enabled: true,
    },
    {
        id: "rule-2",
        name: "Shade-Net A1 Substrate Moisture Floor",
        condition: "Soil Moisture < 45%",
        action: "Open drip manifold for 8 minutes",
        enabled: false,
    },
];
export default function IoTAutomationPage() {
    const [rules, setRules] = useState(INITIAL_RULES);
    const toggleRule = (id) => {
        setRules((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
    };
    return (<div className="space-y-6">
      <PageHeader title="Nursery Automation Rules" description="Configure threshold-driven greenhouse rules with mandatory cooldowns and instant manual override." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Automation" }]}/>

      <DemoModuleNotice moduleName="Greenhouse Threshold Automation (Module 21)"/>

      <div className="space-y-4">
        {rules.map((rule) => (<Card key={rule.id}>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
              <div className="flex items-center gap-2.5">
                <Workflow className="h-5 w-5 text-[#0A5030]"/>
                <CardTitle>{rule.name}</CardTitle>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge label={rule.enabled ? "Auto Active" : "Manual Override"} tone={rule.enabled ? "success" : "neutral"}/>
                <Switch checked={rule.enabled} onCheckedChange={() => toggleRule(rule.id)} aria-label={`Toggle ${rule.name}`}/>
              </div>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm sm:grid-cols-2">
              <p className="text-xs text-[#64748B]">
                <strong>Trigger:</strong> {rule.condition}
              </p>
              <p className="text-xs text-[#64748B]">
                <strong>Action:</strong> {rule.action}
              </p>
            </CardContent>
          </Card>))}
      </div>
    </div>);
}
