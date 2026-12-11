"use client";
import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ClipboardList, Droplets, Sprout } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
const INITIAL_TASKS = [
    {
        id: "t-1",
        title: "Morning mist irrigation check — Tomato Batch #0041",
        section: "Polyhouse B2",
        due: "08:30 AM",
        done: true,
    },
    {
        id: "t-2",
        title: "Measure leaf count & stem height (sample 20 trays)",
        section: "Shade-Net A1",
        due: "11:00 AM",
        done: false,
    },
    {
        id: "t-3",
        title: "Log daily mortality & cull weak seedlings",
        section: "Greenhouse G1",
        due: "04:00 PM",
        done: false,
    },
];
export default function WorkerDashboardPage() {
    const [tasks, setTasks] = useState(INITIAL_TASKS);
    const toggleTask = (id) => {
        setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
    };
    const completed = tasks.filter((t) => t.done).length;
    return (<div className="space-y-6">
      <PageHeader title="Worker Daily Workspace" description="Complete assigned nursery tasks, record seedling measurements, and check zone irrigation." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Worker Tasks" }]} actions={<Button asChild>
            <Link href="/seedlings/NAI-TOM-2026-0041/timeline">
              Log Growth Update
            </Link>
          </Button>}/>

      <DemoModuleNotice moduleName="Nursery Worker Tasks (Modules 5, 7, 8, 16)"/>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Assigned Nursery" value="GreenValley" hint="Polyhouse B2 & Shade-Net A1" icon={Sprout}/>
        <StatCard label="Today's Tasks" value={`${completed} / ${tasks.length}`} hint="Completed today" icon={ClipboardList}/>
        <StatCard label="Irrigation Schedule" value="Next 16:30" hint="Zone B2 misting · 10 min" icon={Droplets}/>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Assigned Tasks</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {tasks.map((task) => (<div key={task.id} className="flex flex-col justify-between gap-3 rounded-[10px] border border-[#E2E8E3] p-4 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <p className={`text-sm font-medium ${task.done ? "line-through text-[#64748B]" : "text-[#17251D]"}`}>
                  {task.title}
                </p>
                <p className="text-xs text-[#64748B]">
                  {task.section} · Due {task.due}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge label={task.done ? "Completed" : "Pending"} tone={task.done ? "success" : "warning"}/>
                <Button size="sm" variant={task.done ? "outline" : "default"} onClick={() => toggleTask(task.id)}>
                  <CheckCircle2 className="h-4 w-4"/>
                  {task.done ? "Reopen" : "Mark done"}
                </Button>
              </div>
            </div>))}
        </CardContent>
      </Card>
    </div>);
}
