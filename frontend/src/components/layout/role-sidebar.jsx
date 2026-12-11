"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sprout, LogOut, LogIn } from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";
import { useLanguage } from "@/features/i18n/language-context";
import { getNavForRole, ROLE_LABELS } from "@/lib/permissions";
import { NavIcon } from "@/components/layout/nav-icon";
const SECTION_TITLES = {
    overview: "Workspace",
    nursery: "Nursery & Traceability",
    ai: "AI Intelligence",
    agriculture: "Precision Agriculture",
    iot: "IoT & Protection",
    commerce: "Commerce & Planning",
    system: "System",
};
export function RoleSidebar() {
    const pathname = usePathname();
    const { role, isAuthenticated, user, email, previewRole, setPreviewRole, logout } = useAuth();
    const { t } = useLanguage();
    const items = getNavForRole(role);
    const grouped = items.reduce((acc, item) => {
        if (!acc[item.section])
            acc[item.section] = [];
        acc[item.section].push(item);
        return acc;
    }, {});
    return (<aside className="hidden lg:flex lg:w-[248px] lg:shrink-0 lg:flex-col bg-[#0A5030] text-white border-r border-[#063820]">
      <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#DCEEE3] text-[#063820]">
          <Sprout className="h-5 w-5" aria-hidden="true"/>
        </div>
        <div>
          <Link href="/" className="text-base font-bold tracking-tight text-white">
            KrishiNest-AI
          </Link>
          <p className="text-[11px] font-normal text-[#DCEEE3]/80">
            {ROLE_LABELS[role]}
          </p>
        </div>
      </div>

      {!isAuthenticated && (<div className="mx-3 mt-3 rounded-[10px] bg-[#063820] p-2.5 text-xs">
          <label htmlFor="preview-role-select" className="block text-[11px] text-[#DCEEE3]/80 mb-1">
            Preview role navigation
          </label>
          <select id="preview-role-select" value={previewRole ?? "farmer"} onChange={(e) => setPreviewRole(e.target.value)} className="w-full rounded-[8px] border border-white/15 bg-[#0A5030] px-2.5 py-1.5 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#DCEEE3]">
            {Object.keys(ROLE_LABELS).map((r) => (<option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>))}
          </select>
        </div>)}

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Sidebar Navigation">
        {Object.entries(grouped).map(([section, sectionItems]) => (<div key={section} className="space-y-1">
            <p className="px-3 text-[11px] font-medium uppercase tracking-wider text-[#DCEEE3]/65">
              {SECTION_TITLES[section] ?? section}
            </p>
            {sectionItems.map((item) => {
                const active = pathname === item.href ||
                    (item.href !== "/" && pathname.startsWith(`${item.href}/`));
                return (<Link key={item.key} href={item.href} className={`flex min-h-[40px] items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm font-medium transition-colors ${active
                        ? "bg-[#DCEEE3] text-[#063820]"
                        : "text-white/90 hover:bg-[#12633E] hover:text-white"}`}>
                  <NavIcon name={item.icon} className="h-4 w-4 shrink-0"/>
                  <span className="truncate">{t(item.labelKey)}</span>
                </Link>);
            })}
          </div>))}
      </nav>

      <div className="border-t border-white/10 p-3">
        {isAuthenticated ? (<div className="flex items-center justify-between gap-2 rounded-[10px] bg-[#063820] px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-white">
                {user?.display_name || email || "Signed-in user"}
              </p>
              <p className="truncate text-[11px] text-[#DCEEE3]/75">
                {ROLE_LABELS[role]}
              </p>
            </div>
            <button type="button" onClick={logout} className="rounded-[8px] p-1.5 text-[#DCEEE3] hover:bg-[#12633E] hover:text-white" aria-label="Sign out" title="Sign out">
              <LogOut className="h-4 w-4"/>
            </button>
          </div>) : (<Link href="/login" className="flex min-h-[40px] items-center justify-center gap-2 rounded-[10px] bg-[#DCEEE3] px-3 py-2 text-sm font-medium text-[#063820] hover:bg-white transition-colors">
            <LogIn className="h-4 w-4"/>
            <span>Sign in / Register</span>
          </Link>)}
      </div>
    </aside>);
}
