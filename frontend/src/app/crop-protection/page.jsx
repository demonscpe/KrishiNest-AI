import Link from "next/link";
import { ArrowRight, BellRing, Camera, ShieldAlert, ShieldCheck } from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { SiteFooter } from "@/components/layout/site-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const STEPS = [
  {
    icon: Camera,
    title: "Detect",
    description:
      "A perimeter camera or sensor flags a possible animal intrusion for review.",
  },
  {
    icon: ShieldAlert,
    title: "Review",
    description:
      "The event is shown with its location, timestamp, and severity so a person can assess it.",
  },
  {
    icon: BellRing,
    title: "Alert safely",
    description:
      "The system can issue a visible LED indicator and a non-harmful buzzer or acoustic chime.",
  },
];

export default function PublicCropProtectionPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F7] text-[#17251D]">
      <PublicNavbar />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-4 py-10 sm:px-6 lg:py-14">
        <section className="max-w-3xl space-y-4">
          <p className="inline-flex items-center gap-2 rounded-full bg-[#DCEEE3] px-3 py-1 text-xs font-medium text-[#063820]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Human-reviewed, non-harmful alerts
          </p>
          <h1 className="text-2xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            IoT crop protection
          </h1>
          <p className="text-base leading-relaxed text-[#64748B] sm:text-lg">
            Understand how camera-based animal intrusion detection can help
            protect nursery and farm boundaries with clear alerts and safe
            deterrence.
          </p>
        </section>

        <section aria-label="How crop protection works" className="grid gap-4 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, description }, index) => (
            <Card key={title}>
              <CardHeader>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCEEE3] text-[#0A5030]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <CardTitle className="pt-2">
                  {index + 1}. {title}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-relaxed text-[#64748B]">
                {description}
              </CardContent>
            </Card>
          ))}
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Designed for safe, accountable response</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-relaxed text-[#64748B]">
            <p>
              Detection events are evidence for people to review, not a command
              to harm wildlife or livestock. Any buzzer or LED response should be
              locally approved, non-injurious, and easy to disable.
            </p>
            <Button asChild>
              <Link href="/login">
                Sign in to the dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}
