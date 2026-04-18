"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Clock3 } from "lucide-react";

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

  if (!isHydrated || !isAuthenticated || !activeRequest || activeRequest.status === "completed" || pathname === "/tracking") {
    return null;
  }

  const statusMeta = floatingStatusMeta[activeRequest.status];

  return (
    <Link
      href="/tracking"
      className="fixed inset-x-3 bottom-3 z-50 overflow-hidden rounded-[1.35rem] border border-primary/12 bg-white/96 p-4 shadow-[0_24px_70px_-30px_rgba(89,73,181,0.45)] backdrop-blur transition hover:-translate-y-0.5 hover:shadow-[0_28px_80px_-30px_rgba(89,73,181,0.5)] sm:bottom-5 sm:left-auto sm:right-5 sm:w-[360px] sm:rounded-[1.6rem]"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary/75">Request progress</p>
          <p className="mt-2 text-base font-semibold text-[#342d55] sm:text-lg">{statusMeta.label}</p>
          <p className="mt-2 hidden text-sm leading-6 text-muted-foreground sm:block">{statusMeta.description}</p>
        </div>
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <ArrowUpRight className="size-4" />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-sm sm:mt-4">
        <span className="truncate font-medium text-[#342d55]">{activeRequest.careType}</span>
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <Clock3 className="size-4" />
          Track status
        </span>
      </div>

      <div className="mt-3 h-2 rounded-full bg-primary/10">
        <div
          className={cn("h-full rounded-full bg-[linear-gradient(90deg,#7a67ec_0%,#5e49db_100%)] transition-all duration-500")}
          style={{ width: `${statusMeta.progress}%` }}
        />
      </div>
    </Link>
  );
}
