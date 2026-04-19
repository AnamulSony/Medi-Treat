"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

import { useHydrated, usePatientPortal, type CareStatus } from "./patient-portal-provider";

const floatingStatusMeta: Record<CareStatus, { label: string; progress: number; description: string }> = {
  submitted: {
    label: "Waiting for admin approval",
    progress: 18,
    description: "Your request has been submitted and is now under admin review.",
  },
  approved: {
    label: "Care request approved",
    progress: 34,
    description: "The care scope is approved and the team assignment is being prepared.",
  },
  assigned: {
    label: "Care team assigned",
    progress: 52,
    description: "A doctor and helper have been assigned to the home visit.",
  },
  on_the_way: {
    label: "Team on the way",
    progress: 72,
    description: "The medical team is traveling to the patient location.",
  },
  arrived: {
    label: "Team arrived",
    progress: 84,
    description: "The care team has arrived and is preparing to begin the visit.",
  },
  in_service: {
    label: "Visit in progress",
    progress: 92,
    description: "The doctor and helper are currently providing care at home.",
  },
  completed: {
    label: "Visit completed",
    progress: 100,
    description: "The home visit has been completed.",
  },
};

export function ActiveRequestFloatingCard() {
  const pathname = usePathname();
  const isHydrated = useHydrated();
  const { activeRequest, isAuthenticated } = usePatientPortal();

  if (
    !isHydrated ||
    !isAuthenticated ||
    !activeRequest ||
    activeRequest.status === "completed" ||
    pathname === "/tracking"
  ) {
    return null;
  }

  const statusMeta = floatingStatusMeta[activeRequest.status];
  const isMoving = activeRequest.status === "on_the_way" || activeRequest.status === "in_service";

  return (
    <Link
      href="/tracking"
      className={cn(
        "fixed inset-x-3 bottom-3 z-50 block overflow-hidden rounded-[1.6rem] sm:bottom-6 sm:left-auto sm:right-6 sm:w-[340px]",
        "animate-in slide-in-from-bottom-5 fade-in-0 duration-500 fill-mode-forwards",
        "bg-white/95 backdrop-blur-md",
        "border border-white/80 shadow-[0_20px_60px_-15px_rgba(89,73,181,0.40),0_0_0_1px_rgba(89,73,181,0.07)]",
        "transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_72px_-15px_rgba(89,73,181,0.55),0_0_0_1px_rgba(89,73,181,0.12)]",
        "group",
      )}
    >
      {/* Gradient top accent */}
      <div className="h-[3px] w-full bg-[linear-gradient(90deg,#7a67ec_0%,#9f7aea_50%,#5e49db_100%)]" />

      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="relative flex size-2.5 shrink-0">
              <span className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-70", isMoving ? "bg-emerald-400" : "bg-primary/60")} />
              <span className={cn("relative inline-flex size-2.5 rounded-full", isMoving ? "bg-emerald-500" : "bg-primary")} />
            </span>
            <p className="text-base font-semibold text-[#342d55]">{statusMeta.label}</p>
          </div>
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-all duration-200 group-hover:bg-primary group-hover:text-white">
            <ArrowUpRight className="size-4" />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="truncate text-sm text-muted-foreground">{activeRequest.careType}</span>
          <span className="shrink-0 text-xs font-bold text-primary">{statusMeta.progress}%</span>
        </div>

        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-primary/10">
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,#7a67ec_0%,#9f7aea_50%,#5e49db_100%)] transition-all duration-700 ease-out"
            style={{ width: `${statusMeta.progress}%` }}
          />
        </div>
      </div>
    </Link>
  );
}
