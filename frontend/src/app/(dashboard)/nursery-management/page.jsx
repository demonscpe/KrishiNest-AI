"use client";
import { useState } from "react";
import { Warehouse, MapPin, Users, Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/shared/filter-bar";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { FileUploader } from "@/components/shared/file-uploader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_NURSERIES } from "@/features/demo/preview-data";
import { formatNumber } from "@/lib/utils";
export default function NurseriesPage() {
    const [search, setSearch] = useState("");
    const [showUploader, setShowUploader] = useState(false);
    const filtered = DEMO_NURSERIES.filter((n) => n.name.toLowerCase().includes(search.toLowerCase()) ||
        n.location.toLowerCase().includes(search.toLowerCase()));
    return (<div className="space-y-6">
      <PageHeader title="Nursery Management" description="Manage nursery sites, growing sections, infrastructure capacity, worker assignments, and gallery uploads." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Nurseries" }]} actions={<Button onClick={() => setShowUploader((v) => !v)}>
            <Plus className="h-4 w-4"/>
            {showUploader ? "Hide gallery upload" : "Upload nursery photo"}
          </Button>}/>

      <DemoModuleNotice moduleName="Nursery Sites & Sections (Module 5)"/>

      {showUploader && (<Card>
          <CardHeader>
            <CardTitle>Nursery Gallery Upload (Supabase Storage)</CardTitle>
          </CardHeader>
          <CardContent>
            <FileUploader bucket="nursery-images" label="Upload nursery site or polyhouse photo"/>
          </CardContent>
        </Card>)}

      <FilterBar search={search} onSearchChange={setSearch} placeholder="Search nursery name or district..."/>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((nursery) => (<Card key={nursery.id}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#DCEEE3] text-[#0A5030]">
                  <Warehouse className="h-5 w-5"/>
                </div>
                <StatusBadge label={nursery.verified ? "Verified" : "Pending"} tone={nursery.verified ? "success" : "warning"}/>
              </div>
              <CardTitle className="mt-3">{nursery.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="flex items-center gap-1.5 text-xs text-[#64748B]">
                <MapPin className="h-3.5 w-3.5 text-[#0A5030]"/>
                {nursery.location} ({nursery.coordinates})
              </p>
              <div className="rounded-[10px] border border-[#E2E8E3] bg-[#F7F9F7] p-3 text-xs space-y-1">
                <p>
                  <span className="text-[#64748B]">Infrastructure:</span>{" "}
                  <strong className="font-medium">{nursery.infrastructure}</strong>
                </p>
                <p>
                  <span className="text-[#64748B]">Capacity:</span>{" "}
                  <strong className="font-medium">
                    {formatNumber(nursery.capacity)} seedlings ({nursery.sections} sections)
                  </strong>
                </p>
                <p>
                  <span className="text-[#64748B]">Available stock:</span>{" "}
                  <strong className="font-medium text-[#0A5030]">
                    {formatNumber(nursery.availableSeedlings)}
                  </strong>
                </p>
              </div>
              <div className="flex items-center justify-between pt-1 text-xs text-[#64748B]">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5"/>
                  {nursery.workers} assigned workers
                </span>
                <span className="font-medium text-[#0A5030]">Active</span>
              </div>
            </CardContent>
          </Card>))}
      </div>
    </div>);
}
