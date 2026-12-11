"use client";
import { useState } from "react";
import { Landmark, CalendarCheck } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/shared/filter-bar";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_SCHEMES } from "@/features/demo/preview-data";
export default function SchemesPage() {
    const [search, setSearch] = useState("");
    const filtered = DEMO_SCHEMES.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.category.toLowerCase().includes(search.toLowerCase()));
    return (<div className="space-y-6">
      <PageHeader title="Government Schemes & Subsidies" description="Explore verified central and state agricultural subsidies for polyhouses, solar pumps, and micro-irrigation." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Schemes" }]}/>

      <DemoModuleNotice moduleName="Government Schemes Directory (Module 26)"/>

      <FilterBar search={search} onSearchChange={setSearch} placeholder="Search scheme name or category..."/>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((sch) => (<Card key={sch.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <Badge>{sch.category}</Badge>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                  <CalendarCheck className="h-3.5 w-3.5 text-[#0A5030]"/>
                  {sch.lastVerified}
                </span>
              </div>
              <CardTitle className="mt-2 flex items-start gap-2">
                <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-[#0A5030]"/>
                <span>{sch.name}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-[#64748B]">
              <p>
                <strong className="text-[#17251D]">Coverage:</strong> {sch.state}
              </p>
              <p>
                <strong className="text-[#17251D]">Eligibility:</strong> {sch.eligibility}
              </p>
              <p className="rounded-[8px] bg-[#DCEEE3]/50 p-2.5 text-[#063820] font-medium">
                {sch.benefit}
              </p>
            </CardContent>
          </Card>))}
      </div>
    </div>);
}
