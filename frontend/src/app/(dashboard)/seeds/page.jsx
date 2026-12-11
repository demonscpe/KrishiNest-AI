"use client";
import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/shared/filter-bar";
import { DataTable } from "@/components/shared/data-table";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Select } from "@/components/ui/select";
import { DEMO_SEEDS } from "@/features/demo/preview-data";
export default function SeedsPage() {
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("ALL");
    const filtered = DEMO_SEEDS.filter((s) => {
        const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
            s.supplier.toLowerCase().includes(search.toLowerCase());
        const matchesCat = category === "ALL" || s.category === category;
        return matchesSearch && matchesCat;
    });
    const columns = [
        {
            key: "name",
            header: "Seed & Variety",
            cell: (r) => (<div>
          <p className="font-medium text-[#17251D]">{r.name}</p>
          <p className="text-xs text-[#64748B]">{r.variety}</p>
        </div>),
        },
        { key: "category", header: "Category", cell: (r) => r.category },
        { key: "supplier", header: "Supplier", cell: (r) => r.supplier },
        {
            key: "qty",
            header: "Stock (kg)",
            cell: (r) => <span className="tabular-nums font-medium">{r.quantityKg} kg</span>,
        },
        {
            key: "germ",
            header: "Germination",
            cell: (r) => <span className="tabular-nums">{r.germinationRate}%</span>,
        },
        { key: "expiry", header: "Expiry", cell: (r) => r.expiryDate },
        {
            key: "status",
            header: "Status",
            cell: (r) => (<StatusBadge label={r.status} tone={r.status === "Healthy Stock"
                    ? "success"
                    : r.status === "Expiring Soon"
                        ? "danger"
                        : "warning"}/>),
        },
    ];
    return (<div className="space-y-6">
      <PageHeader title="Seed Inventory & Suppliers" description="Monitor certified seed lots, supplier purchase records, germination test rates, and expiry dates." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Seeds" }]}/>

      <DemoModuleNotice moduleName="Seed Inventory & Suppliers (Module 6)"/>

      <FilterBar search={search} onSearchChange={setSearch} placeholder="Search seed variety or supplier...">
        <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter category" className="h-10 w-40">
          <option value="ALL">All categories</option>
          <option value="Vegetable">Vegetable</option>
          <option value="Spice">Spice</option>
          <option value="Flower">Flower</option>
        </Select>
      </FilterBar>

      <DataTable data={filtered} columns={columns} keyExtractor={(r) => r.id} mobileCard={(r) => (<div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium">{r.name}</p>
                <p className="text-xs text-[#64748B]">{r.supplier}</p>
              </div>
              <StatusBadge label={r.status} tone={r.status === "Healthy Stock" ? "success" : "warning"}/>
            </div>
            <div className="flex justify-between text-xs text-[#64748B]">
              <span>Stock: {r.quantityKg} kg</span>
              <span>Germ: {r.germinationRate}%</span>
              <span>Exp: {r.expiryDate}</span>
            </div>
          </div>)}/>
    </div>);
}
