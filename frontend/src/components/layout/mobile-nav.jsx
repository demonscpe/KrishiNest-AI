"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Bot, Menu, X, Sprout, Package, Store, LogOut } from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";
import { useLanguage } from "@/features/i18n/language-context";
import { getNavForRole, ROLE_DEFAULT_HOME, ROLE_LABELS } from "@/lib/permissions";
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
    const homeHref = ROLE_DEFAULT_HOME[role];
    const primaryTabs = role === "farmer" ? [
        { href: "/farmer", label: t("nav.home"), icon: Home },
        { href: "/farmer/plants", label: t("farmerNav.plants"), icon: Sprout },
        { href: "/marketplace", label: t("farmerNav.marketplace"), icon: Store },
        { href: "/orders", label: t("farmerNav.orders"), icon: Package },
    ] : role === "nursery_owner" ? [
        { href: homeHref, label: t("nav.home"), icon: Home },
        { href: "/seedlings", label: t("nav.seedlings"), icon: Sprout },
        { href: "/orders", label: t("nav.orders"), icon: Package },
        { href: "/assistant", label: t("nav.assistant"), icon: Bot },
    ] : [
        { href: homeHref, label: t("nav.home"), icon: Home },
        { href: "/assistant", label: "AI", icon: Bot },
    ];
    return (<>
      <nav aria-label="Mobile bottom navigation" style={{ gridTemplateColumns: `repeat(${primaryTabs.length + 1}, minmax(0, 1fr))` }} className="fixed inset-x-0 bottom-0 z-40 grid h-[calc(4rem+env(safe-area-inset-bottom))] border-t border-[#E2E8E3] bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(10,80,48,0.06)] backdrop-blur lg:hidden">
        {primaryTabs.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (<Link key={tab.href} href={tab.href} aria-label={tab.label} aria-current={active ? "page" : undefined} className={`flex min-w-0 flex-col items-center justify-center gap-1 px-0.5 text-[10px] font-medium sm:text-xs ${active ? "text-[#0A5030]" : "text-[#64748B]"}`}>
              <Icon className="h-5 w-5" aria-hidden="true"/>
              <span className="max-w-full truncate">{tab.label}</span>
            </Link>);
        })}
        <button ref={menuButton} type="button" onClick={() => setDrawerOpen(true)} aria-expanded={drawerOpen} aria-controls="mobile-navigation-menu" className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-[#64748B]" aria-label="Open more navigation">
          <Menu className="h-5 w-5" aria-hidden="true"/>
          <span>More</span>
        </button>
      </nav>

      {drawerOpen && (<div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#063820]/45" onClick={() => { setDrawerOpen(false); menuButton.current?.focus(); }}/>
          <div ref={drawer} id="mobile-navigation-menu" role="dialog" aria-modal="true" aria-label="More navigation" className="relative ml-auto flex h-full w-80 max-w-[88vw] flex-col bg-[#0A5030] text-white shadow-xl">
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
              {items.filter(item => !primaryTabs.some(tab => tab.href === item.href)).map((item) => {
                const active = pathname === item.href;
                return (<Link key={item.key} href={item.href} onClick={() => setDrawerOpen(false)} className={`flex min-h-[44px] items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium ${active
                        ? "bg-[#DCEEE3] text-[#063820]"
                        : "text-white/90 hover:bg-[#12633E]"}`}>
                    <NavIcon name={item.icon} className="h-4 w-4 shrink-0"/>
                    <span>{role === "farmer" ? t(`farmerNav.${item.key}`) : (item.label || t(item.labelKey))}</span>
                  </Link>);
            })}
            </div>
            {isAuthenticated && <div className="border-t border-white/10 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"><button type="button" onClick={() => { setDrawerOpen(false); logout(); router.replace("/login"); }} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-white/90 hover:bg-[#12633E]"><LogOut className="h-4 w-4"/>Sign out</button></div>}
          </div>
        </div>)}
    </>);
}
