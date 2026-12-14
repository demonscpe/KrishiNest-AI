"use client";

import { useMemo } from "react";
import { spaceName } from "@/features/nursery/space-name";

const types = { shed: "Shed", polyhouse: "Polyhouse", shade_net: "Shade net" };

function Greenhouse({ selected }) {
  const stroke = selected ? "#16623b" : "#779785";
  return <svg viewBox="0 0 280 170" className="h-40 w-full" aria-hidden="true">
    <g stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
      <path d="M24 112 L143 143 L255 100 L136 69 Z" fill="#e3f0e5" />
      <path d="M24 112 L24 75 L80 38 L136 50 L136 69 Z" fill="#d7ebdc" fillOpacity=".7" />
      <path d="M136 69 L136 50 L192 14 L255 63 L255 100 Z" fill="#c8e1ce" fillOpacity=".45" />
      <path d="M24 75 L80 38 L192 14 L136 50 Z" fill="#eaf6eb" fillOpacity=".8" />
      <path d="M136 50 L192 14 L255 63 L255 100 L143 143 L24 112 L24 75 M136 50 L136 87 M24 75 L136 103 L255 63 M136 103 L136 143" fill="none" />
      {[0.2, 0.4, 0.6, 0.8].map(t => <g key={t} fill="none" opacity=".75">
        <path d={`M${24 + 112*t} ${75 - 25*t} L${80 + 112*t} ${38 - 24*t} L${136 + 119*t} ${50 + 13*t}`} />
        <path d={`M${24 + 112*t} ${75 + 28*t} L${24 + 112*t} ${112 + 31*t}`} />
        <path d={`M${136 + 119*t} ${103 - 40*t} L${143 + 112*t} ${143 - 43*t}`} />
      </g>)}
      <path d="M39 109 L143 136 M53 103 L157 130 M67 97 L171 124 M81 91 L185 118" fill="none" stroke="#82ae8c" strokeWidth="2" />
    </g>
  </svg>;
}

export function PolyhouseMap({ sheds, batches, selectedId, onSelect, selectedSpaceIds = [], onToggleSpace, selectionDisabled = false }) {
  const activeBySpace = useMemo(() => {
    const result = new Map();
    for (const batch of batches) {
      if (batch.status !== "active") continue;
      let entry = result.get(batch.shed_id);
      if (!entry) { entry = { count: 0, crops: new Set() }; result.set(batch.shed_id, entry); }
      entry.count += 1;
      if (batch.crop) entry.crops.add(batch.crop);
    }
    return result;
  }, [batches]);
  return <div className="rounded-2xl border border-[#dce9df] bg-[#f6faf6] p-4 sm:p-6">
    <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
      <div><p className="text-xs font-bold uppercase tracking-[.14em] text-[#397052]">Your nursery layout</p><p className="mt-1 text-sm text-[#53685b]">Choose a growing space to see its sections and batches.</p></div>
      <span className="text-xs text-[#64786b]">Schematic view · not to scale</span>
    </div>
    {!sheds.length && <p className="text-sm text-[#64748B]">No growing spaces match these filters.</p>}
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {sheds.map(space => {
        const selected = selectedId === space.id;
        const active = activeBySpace.get(space.id);
        const count = active?.count || 0;
        const crops = active ? [...active.crops] : [];
        return <div key={space.id}><label className="mb-2 flex items-center gap-2 text-sm text-[#405349]"><input type="checkbox" disabled={selectionDisabled} checked={selectedSpaceIds.includes(space.id)} onChange={e => onToggleSpace(space.id, e.target.checked)}/>Select {spaceName(space)}</label><button type="button" aria-pressed={selected} onClick={() => onSelect(space.id)} className={`group rounded-xl border p-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A5030] ${selected ? "border-[#28774a] bg-white shadow-sm" : "border-[#dce9df] bg-white/70 hover:border-[#7aaa88] hover:bg-white"}`}>
          <div className="flex items-center justify-between gap-2"><span className="text-xs font-medium text-[#54705c]">{types[space.structure_type] || "Shed"}</span>{space.is_sample && <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-800">Sample data</span>}</div>
          <Greenhouse selected={selected}/>
          <div className="flex items-end justify-between gap-2"><div><span className="block font-semibold text-[#153c27]">{spaceName(space)}</span><span className="mt-1 block text-xs text-[#607568]">{count} active {count === 1 ? "batch" : "batches"} · {(space.sections || []).length} sections</span></div><span className="text-xs font-semibold text-[#17603a]">{selected ? "Selected" : "View"}</span></div>
          <span className="mt-2 block text-xs text-[#53685b]">{crops.length ? `Growing: ${crops.join(", ")}` : "No active batches yet"}</span>
        </button></div>;
      })}
    </div>
  </div>;
}
