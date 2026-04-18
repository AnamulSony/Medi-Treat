"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Settings } from "lucide-react";
import { ActiveRequestFloatingCard } from "./active-request-floating-card";
import { WebsiteFooter, WebsiteHeader } from "./patient-home-website";
import { usePatientPortal } from "./patient-portal-provider";

const pageMeta: Record<string, { eyebrow: string; title: string; description: string }> = {
  "/request": {
    eyebrow: "Care request",
    title: "Request structured recovery support at home",
    description: "Submit care details, review the visit information, and continue with a clear request flow.",
  },
  "/tracking": {
    eyebrow: "Visit progress",
    title: "Follow your care status with clarity",
    description: "See the current service stage, visit progress, and support information in one place.",
  },
  "/doctor": {
    eyebrow: "Care team",
    title: "Review the assigned medical team",
    description: "Browse the available doctors and view the care team information prepared for recovery visits.",
  },
  "/schedule": {
    eyebrow: "Request history",
    title: "Review current and past care requests",
    description: "Keep active requests, completed visits, and closed request history organized in one place.",
  },
  "/settings": {
    eyebrow: "Account settings",
    title: "Manage your patient account",
    description: "Review your account details and sign-out options without leaving the website experience.",
  },
};

export function PatientPortalShell({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  usePatientPortal();
  const currentPage = pageMeta[pathname] ?? {
    eyebrow: "Medi Treat",
    title: "Professional recovery support at home",
    description: "Browse the care flow, request support, and stay informed with a simple website experience.",
  };
  const showPageIntro = pathname !== "/request" && pathname !== "/tracking";

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#fbfaff_0%,#f5f1ff_48%,#f8f5ff_100%)] text-foreground">
      <WebsiteHeader />

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-10">
        {showPageIntro ? (
          <section className="rounded-[2rem] border border-white/70 bg-white/75 px-6 py-7 shadow-[0_18px_70px_-42px_rgba(89,73,181,0.34)] backdrop-blur">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-primary">{currentPage.eyebrow}</p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#342d55] lg:text-4xl">{currentPage.title}</h1>
                <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">{currentPage.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/request"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-[0_18px_38px_-18px_rgba(89,73,181,0.72)] transition hover:bg-primary/90"
                >
                  Start Request
                  <ChevronRight className="size-4" />
                </Link>
                <Link
                  href="/settings"
                  className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2.5 text-sm font-semibold text-[#4e476e] transition hover:bg-secondary/80"
                >
                  <Settings className="size-4" />
                  Settings
                </Link>
              </div>
            </div>
          </section>
        ) : null}

        <main className={showPageIntro ? "pt-6" : ""}>{children}</main>
      </div>

      <WebsiteFooter />
      <ActiveRequestFloatingCard />
    </div>
  );
}
