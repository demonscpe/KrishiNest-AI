"use client";

import { useMemo, useState } from "react";
import { MapPin, Search, Warehouse } from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { SiteFooter } from "@/components/layout/site-footer";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_NURSERIES } from "@/features/demo/preview-data";
import { formatNumber } from "@/lib/utils";

export default function PublicNurseriesPage() {
  const [query, setQuery] = useState("");
  const nurseries = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return DEMO_NURSERIES;
    return DEMO_NURSERIES.filter((nursery) =>
      `${nursery.name} ${nursery.location}`.toLowerCase().includes(normalized)
    );
  }, [query]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F7] text-[#17251D]">
      <PublicNavbar />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-10 sm:px-6 lg:py-14">
        <section className="max-w-3xl space-y-4">
          <h1 className="text-2xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            Discover nurseries near you
          </h1>
          <p className="text-base leading-relaxed text-[#64748B] sm:text-lg">
            Browse nursery profiles, locations, growing facilities, and sample
            seedling availability.
          </p>
        </section>

        <label className="relative block max-w-xl">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            type="search"
            placeholder="Search nursery or location..."
            aria-label="Search nurseries by name or location"
            className="h-11 w-full rounded-xl border border-[#E2E8E3] bg-white pl-10 pr-3 text-sm focus:border-[#0A5030] focus:outline-none focus:ring-2 focus:ring-[#0A5030]/20"
          />
        </label>

        <p className="text-sm text-[#64748B]">
          Showing sample directory data; availability is for demonstration only.
        </p>

        {nurseries.length ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {nurseries.map((nursery) => (
              <Card key={nursery.id}>
                <CardHeader className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCEEE3] text-[#0A5030]">
                      <Warehouse className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <StatusBadge
                      label={nursery.verified ? "Verified" : "Pending verification"}
                      tone={nursery.verified ? "success" : "warning"}
                    />
                  </div>
                  <CardTitle>{nursery.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <p className="flex items-center gap-2 text-[#64748B]">
                    <MapPin className="h-4 w-4 shrink-0 text-[#0A5030]" aria-hidden="true" />
                    {nursery.location}
                  </p>
                  <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F7F9F7] p-3">
                    <div>
                      <p className="text-xs text-[#64748B]">Facilities</p>
                      <p className="mt-1 font-medium">{nursery.infrastructure}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#64748B]">Sections</p>
                      <p className="mt-1 font-medium">{nursery.sections}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#64748B]">Capacity</p>
                      <p className="mt-1 font-medium">
                        {formatNumber(nursery.capacity)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#64748B]">Sample availability</p>
                      <p className="mt-1 font-medium text-[#0A5030]">
                        {formatNumber(nursery.availableSeedlings)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-[#E2E8E3] bg-white p-6 text-sm text-[#64748B]">
            No nurseries match that search. Try another name or location.
          </p>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
