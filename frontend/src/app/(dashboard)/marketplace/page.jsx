"use client";
import { useState } from "react";
import Link from "next/link";
import { Store, QrCode, ShoppingCart, Check } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/shared/filter-bar";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { DEMO_MARKETPLACE_ITEMS } from "@/features/demo/preview-data";
import { formatCurrency } from "@/lib/utils";
export default function MarketplacePage() {
    const [search, setSearch] = useState("");
    const [cropFilter, setCropFilter] = useState("ALL");
    const [cartIds, setCartIds] = useState([]);
    const filtered = DEMO_MARKETPLACE_ITEMS.filter((item) => {
        const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) ||
            item.nursery.toLowerCase().includes(search.toLowerCase());
        const matchesCrop = cropFilter === "ALL" || item.crop === cropFilter;
        return matchesSearch && matchesCrop;
    });
    const toggleCart = (id) => {
        setCartIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
    };
    return (<div className="space-y-6">
      <PageHeader title="Verified Seedling Marketplace" description="Discover graded seedlings from verified nurseries, inspect public QR passports, and reserve stock." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Marketplace" }]} actions={<Button asChild variant="secondary">
            <Link href="/orders">
              <ShoppingCart className="h-4 w-4"/>
              Selected ({cartIds.length})
            </Link>
          </Button>}/>

      <DemoModuleNotice moduleName="Seedling Marketplace & Checkout (Module 23)"/>

      <FilterBar search={search} onSearchChange={setSearch} placeholder="Search crop, variety, or nursery...">
        <Select value={cropFilter} onChange={(e) => setCropFilter(e.target.value)} aria-label="Filter by crop" className="h-10 w-40">
          <option value="ALL">All crops</option>
          <option value="Tomato">Tomato</option>
          <option value="Chilli">Chilli</option>
          <option value="Brinjal">Brinjal</option>
          <option value="Banana">Banana</option>
        </Select>
      </FilterBar>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => {
            const inCart = cartIds.includes(item.id);
            return (<Card key={item.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <StatusBadge label={item.grade} tone="success"/>
                  <span className="text-xs text-[#64748B]">{item.location}</span>
                </div>
                <CardTitle className="mt-2 flex items-start gap-2">
                  <Store className="mt-0.5 h-4 w-4 shrink-0 text-[#0A5030]"/>
                  <span>{item.title}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p className="text-xs text-[#64748B]">
                  {item.nursery} · Age {item.ageDays} days · {item.stockTrays} units available
                </p>
                <div className="flex items-baseline justify-between">
                  <span className="text-xl font-medium text-[#0A5030]">
                    {formatCurrency(item.priceInr)}
                  </span>
                  <span className="text-xs text-[#64748B]">per {item.unit}</span>
                </div>
                <div className="flex gap-2 pt-1">
                  <Button size="sm" variant={inCart ? "secondary" : "default"} className="flex-1" onClick={() => toggleCart(item.id)}>
                    {inCart ? (<>
                        <Check className="h-4 w-4"/>
                        Reserved
                      </>) : ("Reserve Batch")}
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/passport/${item.qrToken}`}>
                      <QrCode className="h-4 w-4"/>
                      QR
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>);
        })}
      </div>
    </div>);
}
