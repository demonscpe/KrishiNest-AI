"use client";
import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/shared/filter-bar";
import { DataTable } from "@/components/shared/data-table";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { StatusBadge } from "@/components/shared/status-badge";
import { Select } from "@/components/ui/select";
import { DEMO_ORDERS } from "@/features/demo/preview-data";
import { formatCurrency } from "@/lib/utils";
export default function OrdersPage() {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const filtered = DEMO_ORDERS.filter((o) => {
        const matchesSearch = o.id.toLowerCase().includes(search.toLowerCase()) ||
            o.item.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === "ALL" || o.status === statusFilter;
        return matchesSearch && matchesStatus;
    });
    const columns = [
        {
            key: "id",
            header: "Order ID",
            cell: (r) => <span className="font-mono text-xs font-medium">{r.id}</span>,
        },
        { key: "item", header: "Seedlings", cell: (r) => r.item },
        { key: "nursery", header: "Nursery", cell: (r) => r.nursery },
        {
            key: "total",
            header: "Total",
            cell: (r) => (<span className="font-medium text-[#0A5030]">{formatCurrency(r.totalInr)}</span>),
        },
        { key: "date", header: "Date", cell: (r) => r.date },
        {
            key: "status",
            header: "Status",
            cell: (r) => (<StatusBadge label={r.status} tone={r.status === "Delivered" ? "success" : "info"}/>),
        },
    ];
    return (<div className="space-y-6">
      <PageHeader title="Orders & Fulfilment" description="Track seedling reservations, nursery pickup schedules, and transactional stock states." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Orders" }]}/>

      <DemoModuleNotice moduleName="Order Management (Module 23)"/>

      <FilterBar search={search} onSearchChange={setSearch} placeholder="Search order ID or crop...">
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 w-44" aria-label="Filter order status">
          <option value="ALL">All statuses</option>
          <option value="Ready for Pickup">Ready for Pickup</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Delivered">Delivered</option>
        </Select>
      </FilterBar>

      <DataTable data={filtered} columns={columns} keyExtractor={(r) => r.id} mobileCard={(r) => (<div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium text-[#0A5030]">{r.id}</span>
              <StatusBadge label={r.status} tone={r.status === "Delivered" ? "success" : "info"}/>
            </div>
            <p className="text-sm font-medium">{r.item}</p>
            <div className="flex justify-between text-xs text-[#64748B]">
              <span>{r.nursery}</span>
              <span className="font-medium text-[#17251D]">
                {formatCurrency(r.totalInr)}
              </span>
            </div>
          </div>)}/>
    </div>);
}
