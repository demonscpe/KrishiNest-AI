"use client";
import { useState } from "react";
import { Box, Plus, Download, Layers } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { DemoModuleNotice } from "@/components/shared/demo-notice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatNumber } from "@/lib/utils";
const INITIAL_BLOCKS = [
    {
        id: "blk-1",
        type: "Polyhouse",
        label: "Polyhouse B2 (Tomato)",
        x: 24,
        y: 28,
        width: 240,
        height: 120,
        capacitySeedlings: 45000,
        estimatedCostInr: 420000,
    },
    {
        id: "blk-2",
        type: "Shade-Net",
        label: "Shade-Net A1 (Chilli)",
        x: 290,
        y: 28,
        width: 220,
        height: 120,
        capacitySeedlings: 38000,
        estimatedCostInr: 185000,
    },
    {
        id: "blk-3",
        type: "Seedling Bed",
        label: "Hardening Beds H1–H4",
        x: 24,
        y: 175,
        width: 340,
        height: 95,
        capacitySeedlings: 25000,
        estimatedCostInr: 68000,
    },
    {
        id: "blk-4",
        type: "Drip Manifold",
        label: "Main Pump & Fertigation Unit",
        x: 390,
        y: 175,
        width: 120,
        height: 95,
        capacitySeedlings: 0,
        estimatedCostInr: 95000,
    },
];
export default function DigitalTwinPage() {
    const [viewMode, setViewMode] = useState("2d");
    const [blocks, setBlocks] = useState(INITIAL_BLOCKS);
    const [selectedId, setSelectedId] = useState(INITIAL_BLOCKS[0].id);
    const selected = blocks.find((b) => b.id === selectedId) ?? blocks[0];
    const totalCapacity = blocks.reduce((acc, b) => acc + b.capacitySeedlings, 0);
    const totalCost = blocks.reduce((acc, b) => acc + b.estimatedCostInr, 0);
    const addBed = () => {
        const idx = blocks.length + 1;
        const next = {
            id: `blk-${idx}`,
            type: "Seedling Bed",
            label: `Raised Bed R${idx}`,
            x: 30 + ((idx * 35) % 300),
            y: 290,
            width: 150,
            height: 60,
            capacitySeedlings: 12000,
            estimatedCostInr: 32000,
        };
        setBlocks((prev) => [...prev, next]);
        setSelectedId(next.id);
    };
    const exportLayout = () => {
        const blob = new Blob([JSON.stringify({ blocks, totalCapacity, totalCost }, null, 2)], {
            type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "nursery-digital-twin-layout.json";
        a.click();
        URL.revokeObjectURL(url);
    };
    return (<div className="space-y-6">
      <PageHeader title="Digital Nursery Twin" description="Plan polyhouses, shade-nets, seedling beds, and drip manifolds with live capacity and infrastructure estimates." breadcrumbs={[{ label: "Home", href: "/" }, { label: "Digital Twin" }]} actions={<div className="flex flex-wrap gap-2">
            <Button variant={viewMode === "2d" ? "default" : "outline"} size="sm" onClick={() => setViewMode("2d")}>
              <Layers className="h-4 w-4"/>
              2D Blueprint
            </Button>
            <Button variant={viewMode === "3d" ? "default" : "outline"} size="sm" onClick={() => setViewMode("3d")}>
              <Box className="h-4 w-4"/>
              Isometric 3D
            </Button>
            <Button variant="secondary" size="sm" onClick={addBed}>
              <Plus className="h-4 w-4"/>
              Add Bed
            </Button>
            <Button variant="outline" size="sm" onClick={exportLayout}>
              <Download className="h-4 w-4"/>
              Export JSON
            </Button>
          </div>}/>

      <DemoModuleNotice moduleName="Digital Nursery Twin Designer (Module 18)"/>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm sm:text-base">Interactive Nursery Layout Canvas</CardTitle>
            <Badge>{viewMode === "3d" ? "Isometric Projection" : "Top-Down Plan"}</Badge>
          </CardHeader>
          <CardContent>
            <div className="overflow-auto rounded-[12px] border border-[#E2E8E3] bg-[#F7F9F7] p-4">
              <div className="transition-transform duration-300 origin-center" style={viewMode === "3d"
            ? {
                transform: "perspective(900px) rotateX(42deg) rotateZ(-14deg) scale(0.92)",
            }
            : undefined}>
                <svg viewBox="0 0 560 380" className="w-full min-w-[460px] rounded-[10px] border border-[#E2E8E3] bg-white" role="img" aria-label="Digital Nursery Twin layout map">
                  <defs>
                    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8E3" strokeWidth="0.6"/>
                    </pattern>
                  </defs>
                  <rect width="560" height="380" fill="url(#grid)"/>

                  {blocks.map((b) => {
            const isSelected = b.id === selected.id;
            const fill = b.type === "Polyhouse"
                ? "#DCEEE3"
                : b.type === "Shade-Net"
                    ? "#E6F4EA"
                    : b.type === "Drip Manifold"
                        ? "#F1F5F9"
                        : "#F7F9F7";
            return (<g key={b.id} onClick={() => setSelectedId(b.id)} className="cursor-pointer">
                        <rect x={b.x} y={b.y} width={b.width} height={b.height} rx={8} fill={fill} stroke={isSelected ? "#0A5030" : "#94A39B"} strokeWidth={isSelected ? 2.5 : 1.2}/>
                        <text x={b.x + 12} y={b.y + 24} fill="#063820" fontSize="11" fontWeight="500">
                          {b.type}
                        </text>
                        <text x={b.x + 12} y={b.y + 42} fill="#17251D" fontSize="12" fontWeight="700">
                          {b.label}
                        </text>
                        {b.capacitySeedlings > 0 && (<text x={b.x + 12} y={b.y + 62} fill="#64748B" fontSize="11">
                            Cap: {formatNumber(b.capacitySeedlings)}
                          </text>)}
                      </g>);
        })}
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Selected Structure Inspector</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-[#64748B]">Structure</p>
                <p className="text-base font-medium text-[#17251D]">{selected.label}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 rounded-[10px] border border-[#E2E8E3] bg-[#F7F9F7] p-3 text-xs">
                <div>
                  <span className="text-[#64748B]">Type</span>
                  <p className="font-medium">{selected.type}</p>
                </div>
                <div>
                  <span className="text-[#64748B]">Capacity</span>
                  <p className="font-medium tabular-nums">
                    {formatNumber(selected.capacitySeedlings)}
                  </p>
                </div>
                <div>
                  <span className="text-[#64748B]">Footprint</span>
                  <p className="font-medium">
                    {Math.round(selected.width / 10)}m × {Math.round(selected.height / 10)}m
                  </p>
                </div>
                <div>
                  <span className="text-[#64748B]">Est. CapEx</span>
                  <p className="font-medium text-[#0A5030]">
                    {formatCurrency(selected.estimatedCostInr)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Nursery Twin Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Total structures</span>
                <span className="font-medium">{blocks.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Total seedling capacity</span>
                <span className="font-medium text-[#0A5030]">
                  {formatNumber(totalCapacity)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Estimated setup cost</span>
                <span className="font-medium">{formatCurrency(totalCost)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>);
}
