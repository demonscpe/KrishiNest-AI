"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogOut } from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";
import { useLanguage } from "@/features/i18n/language-context";
import { getNavForRole, ROLE_LABELS } from "@/lib/permissions";
import { NavIcon } from "@/components/layout/nav-icon";
export function MobileNav() {
    const pathname = usePathname();
    const router = useRouter();
    const { role, isAuthenticated, previewRole, setPreviewRole, logout } = useAuth();
    const { t } = useLanguage();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const menuButton = useRef(null), closeButton = useRef(null), drawer = useRef(null);
    useEffect(() => { setDrawerOpen(false); }, [pathname]);
    useEffect(() => { if (!drawerOpen) return; const previousOverflow = document.body.style.overflow; document.body.style.overflow = "hidden"; closeButton.current?.focus(); const handleKey = event => { if (event.key === "Escape") { setDrawerOpen(false); menuButton.current?.focus(); } else if (event.key === "Tab") { const controls = drawer.current?.querySelectorAll('a[href], button:not([disabled]), select:not([disabled])'); if (!controls?.length) return; const first = controls[0], last = controls[controls.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } } }; window.addEventListener("keydown", handleKey); return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", handleKey); }; }, [drawerOpen]);
    const items = getNavForRole(role);
    return (<>
      <button ref={menuButton} type="button" onClick={() => setDrawerOpen(true)} aria-expanded={drawerOpen} aria-controls="mobile-navigation-menu" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E2E8E3] bg-white text-[#0A5030] transition hover:bg-[#F2F8F3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5030] lg:hidden" aria-label="Open navigation menu">
        <Menu className="h-5 w-5" aria-hidden="true"/>
      </button>

      {drawerOpen && createPortal(<div className="fixed inset-0 z-[70] flex lg:hidden">
          <div className="fixed inset-0 bg-[#063820]/45" onClick={() => { setDrawerOpen(false); menuButton.current?.focus(); }}/>
          <div ref={drawer} id="mobile-navigation-menu" role="dialog" aria-modal="true" aria-label="Navigation menu" className="relative ml-auto flex h-full w-80 max-w-[88vw] flex-col bg-[#0A5030] text-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <span className="text-base font-bold">KrishiNest-AI</span>
              <button ref={closeButton} type="button" onClick={() => { setDrawerOpen(false); menuButton.current?.focus(); }} className="rounded-[8px] p-2 text-white hover:bg-[#12633E]" aria-label="Close navigation menu">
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
                const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`));
                return (<Link key={item.key} href={item.href} aria-current={active ? "page" : undefined} onClick={() => setDrawerOpen(false)} className={`flex min-h-[44px] items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium ${active
                        ? "bg-[#DCEEE3] text-[#063820]"
                        : "text-white/90 hover:bg-[#12633E]"}`}>
                    <NavIcon name={item.icon} className="h-4 w-4 shrink-0"/>
                    <span>{role === "farmer" ? t(`farmerNav.${item.key}`) : (item.label || t(item.labelKey))}</span>
                  </Link>);
            })}
            </div>
            {isAuthenticated && <div className="border-t border-white/10 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"><button type="button" onClick={() => { setDrawerOpen(false); logout(); router.replace("/login"); }} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-white/90 hover:bg-[#12633E]"><LogOut className="h-4 w-4"/>Sign out</button></div>}
          </div>
        </div>, document.body)}
    </>);
}
