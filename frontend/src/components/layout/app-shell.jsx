"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Sprout, UserCircle2 } from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";
import { ROLE_LABELS } from "@/lib/permissions";
import { RoleSidebar } from "@/components/layout/role-sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { NotificationBell } from "@/components/layout/notification-bell";
import { DashboardFooter } from "@/components/layout/site-footer";
import { DashboardSkeleton } from "@/components/shared/states";
import { Skeleton } from "@/components/ui/skeleton";

export function AppShell({ children }) {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, role, user, email } = useAuth();
  const [quickSearch, setQuickSearch] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  useEffect(() => {
    try {
      const message = sessionStorage.getItem("krishinest_auth_message");
      if (message) { setAuthMessage(message); sessionStorage.removeItem("krishinest_auth_message"); }
    } catch {}
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = quickSearch.trim().toLowerCase();
    if (!q) return;
    if (q.includes("qr") || q.includes("pass")) router.push("/qr-check");
    else if (q.includes("seedling") || q.includes("batch")) router.push("/seedlings");
    else if (q.includes("seed")) router.push("/seeds");
    else if (q.includes("scan") || q.includes("disease")) router.push("/ai/plant-scan");
    else if (q.includes("twin")) router.push("/digital-twin");
    else if (q.includes("iot") || q.includes("protect")) router.push("/iot/protection");
    else if (q.includes("ai") || q.includes("chat")) router.push("/assistant");
    else if (q.includes("about")) router.push("/about");
    else router.push("/marketplace");
  };

  return (
    <div className="flex min-h-screen bg-[#F7F9F7] text-[#17251D]">
      <RoleSidebar />

      <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-[#E2E8E3] bg-white/95 px-3 backdrop-blur sm:h-16 sm:gap-3 sm:px-6">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Link
              href="/"
              className="flex items-center gap-1.5 font-bold text-[#0A5030] lg:hidden"
            >
              <Sprout className="h-4 w-4" aria-hidden="true" />
              <span className="text-xs sm:text-sm">KrishiNest-AI</span>
            </Link>

            <form
              onSubmit={handleSearch}
              className="relative hidden max-w-xs flex-1 sm:block md:max-w-md"
            >
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Jump to module (QR, seedlings, AI scan, IoT...)"
                aria-label="Jump to module"
                className="h-10 w-full rounded-[10px] border border-[#E2E8E3] bg-[#F7F9F7] pl-9 pr-3 text-sm font-normal text-[#17251D] placeholder:text-[#64748B] focus:border-[#0A5030] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A5030]/20"
              />
            </form>
          </div>

          <nav aria-label="Header quick links" className="hidden xl:flex items-center gap-3 text-xs font-medium text-[#64748B]">
            <Link href="/about" className="hover:text-[#0A5030] transition-colors whitespace-nowrap">
              About Us
            </Link>
            <Link href="/marketplace" className="hover:text-[#0A5030] transition-colors whitespace-nowrap">
              Marketplace
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <LanguageSwitcher compact />
            <NotificationBell />

            <Link
              href={isAuthenticated ? "/settings" : "/login"}
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#E2E8E3] bg-white px-2.5 text-xs font-medium text-[#17251D] hover:bg-[#F7F9F7] transition-colors sm:h-10 sm:px-3 sm:text-sm"
            >
              <UserCircle2 className="h-4 w-4 text-[#0A5030]" aria-hidden="true" />
              <span className="hidden md:inline max-w-[140px] truncate">
                {authLoading ? (
                  <Skeleton className="h-3.5 w-20" />
                ) : isAuthenticated ? (
                  user?.display_name || email || "Account"
                ) : (
                  ROLE_LABELS[role]
                )}
              </span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-3 sm:p-6">
          {authMessage && <div role="status" className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-[#b9dcc2] bg-[#edf7ed] px-4 py-3 text-sm text-[#155b31]"><span>{authMessage}</span><button type="button" onClick={() => setAuthMessage("")} aria-label="Dismiss message">×</button></div>}
          {authLoading ? <DashboardSkeleton /> : children}
        </main>

        <DashboardFooter />
      </div>

      <MobileNav />
    </div>
  );
}
