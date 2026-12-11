"use client";

import { useRouter } from "next/navigation";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { SiteFooter } from "@/components/layout/site-footer";
import { QRScanner } from "@/components/shared/qr-scanner";

export default function PublicVerifyPage() {
  const router = useRouter();

  const handleVerify = (token) => {
    router.push(`/passport/${encodeURIComponent(token)}`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F7] text-[#17251D]">
      <PublicNavbar />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-10 sm:px-6 lg:py-14">
        <section className="space-y-3">
          <h1 className="text-2xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            Verify a plant passport
          </h1>
          <p className="text-base leading-relaxed text-[#64748B] sm:text-lg">
            Scan a seedling QR code with your camera or enter its passport code
            to view public batch information and growth history.
          </p>
        </section>
        <QRScanner onVerifyToken={handleVerify} />
      </main>
      <SiteFooter />
    </div>
  );
}
