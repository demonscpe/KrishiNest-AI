"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ScanLine, Bot, Menu, X } from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";
import { useLanguage } from "@/features/i18n/language-context";
import { getNavForRole, ROLE_DEFAULT_HOME, ROLE_LABELS } from "@/lib/permissions";
import { NavIcon } from "@/components/layout/nav-icon";
export function MobileNav() {
    const pathname = usePathname();
    const { role, isAuthenticated, previewRole, setPreviewRole } = useAuth();
    const { t } = useLanguage();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const items = getNavForRole(role);
    const homeHref = ROLE_DEFAULT_HOME[role];
    const primaryTabs = [
        { href: homeHref, label: t("nav.home"), icon: Home },
        { href: "/ai/plant-scan", label: "Scan", icon: ScanLine },
        { href: "/assistant", label: "AI", icon: Bot },
    ];
    return (<>
      <nav aria-label="Mobile bottom navigation" className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-4 border-t border-[#E2E8E3] bg-white safe-area-inset-bottom lg:hidden">
        {primaryTabs.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (<Link key={tab.href} href={tab.href} className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${active ? "text-[#0A5030]" : "text-[#64748B]"}`}>
              <Icon className="h-5 w-5" aria-hidden="true"/>
              <span>{tab.label}</span>
            </Link>);
        })}
        <button type="button" onClick={() => setDrawerOpen(true)} className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-[#64748B]" aria-label="Open more navigation">
          <Menu className="h-5 w-5" aria-hidden="true"/>
          <span>More</span>
        </button>
      </nav>

      {drawerOpen && (<div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#063820]/45" onClick={() => setDrawerOpen(false)}/>
          <div className="relative ml-auto flex h-full w-80 max-w-[85vw] flex-col bg-[#0A5030] text-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <span className="text-base font-bold">KrishiNest-AI</span>
              <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-[8px] p-2 text-white hover:bg-[#12633E]" aria-label="Close navigation menu">
                <X className="h-5 w-5"/>
              </button>
            </div>

            {!isAuthenticated && (<div className="mx-3 mt-3 rounded-[10px] bg-[#063820] p-2.5 text-xs">
                <label className="block text-[11px] text-[#DCEEE3]/80 mb-1">
                  Preview role
                </label>
                <select value={previewRole ?? "farmer"} onChange={(e) => setPreviewRole(e.target.value)} className="w-full rounded-[8px] border border-white/15 bg-[#0A5030] px-2.5 py-2 text-xs font-medium text-white">
                  {Object.keys(ROLE_LABELS).map((r) => (<option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>))}
                </select>
              </div>)}

            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {items.map((item) => {
                const active = pathname === item.href;
                return (<Link key={item.key} href={item.href} onClick={() => setDrawerOpen(false)} className={`flex min-h-[44px] items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium ${active
                        ? "bg-[#DCEEE3] text-[#063820]"
                        : "text-white/90 hover:bg-[#12633E]"}`}>
                    <NavIcon name={item.icon} className="h-4 w-4 shrink-0"/>
                    <span>{t(item.labelKey)}</span>
                  </Link>);
            })}
            </div>
          </div>
        </div>)}
    </>);
}
