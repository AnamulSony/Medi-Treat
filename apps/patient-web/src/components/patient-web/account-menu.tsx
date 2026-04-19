"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ClipboardList, LogOut, Settings } from "lucide-react";

import { cn } from "@/lib/utils";

import { AvatarBadge } from "./avatar-badge";

type AccountMenuProps = {
  fullName: string;
  phone: string;
  email?: string;
  variant?: "website" | "portal";
  compact?: boolean;
  onLogout: () => void;
};

export function AccountMenu({
  fullName,
  phone,
  email,
  variant = "website",
  compact = false,
  onLogout,
}: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const isWebsite = variant === "website";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "inline-flex items-center rounded-full border text-left transition",
          compact ? "gap-0 px-1.5 py-1.5" : "gap-3 px-2.5 py-2",
          isWebsite
            ? "border-primary/20 bg-primary/6 text-primary hover:bg-primary/10"
            : "border-white/70 bg-white/88 text-foreground hover:bg-white",
        )}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Open account menu"
      >
        <AvatarBadge initials={getInitials(fullName)} size={isWebsite ? "sm" : "md"} />
        {!compact ? (
          <>
            <div className="hidden leading-tight sm:block">
              <p className={cn("font-semibold", isWebsite ? "text-primary" : "text-foreground")}>
                {fullName}
              </p>
              <p className={cn("text-xs", isWebsite ? "text-primary/75" : "text-muted-foreground")}>
                {phone}
              </p>
            </div>
            <ChevronDown
              className={cn(
                "size-4 transition-transform",
                open && "rotate-180",
                isWebsite ? "text-primary/70" : "text-muted-foreground",
              )}
            />
          </>
        ) : null}
      </button>

      {open ? (
        <div
          className={cn(
            "absolute right-0 top-[calc(100%+0.75rem)] z-50 w-[290px] rounded-[1.5rem] border bg-white p-3 shadow-[0_26px_80px_-36px_rgba(67,51,152,0.42)]",
            isWebsite ? "border-primary/14" : "border-white/70",
          )}
        >
          <div className="rounded-[1.2rem] bg-[linear-gradient(180deg,#fbf9ff_0%,#f4efff_100%)] p-4">
            <div className="flex items-center gap-3">
              <AvatarBadge initials={getInitials(fullName)} />
              <div className="min-w-0">
                <p className="truncate font-semibold text-[#342d55]">{fullName}</p>
                <p className="truncate text-sm text-muted-foreground">{phone}</p>
                {email ? <p className="truncate text-xs text-muted-foreground">{email}</p> : null}
              </div>
            </div>
          </div>

          <div className="mt-3 space-y-1">
            <Link
              href="/schedule"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-[1rem] px-3 py-3 text-sm font-medium text-[#342d55] transition hover:bg-primary/6"
            >
              <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                <ClipboardList className="size-4" />
              </div>
              Request History
            </Link>
            <Link
              href="/settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-[1rem] px-3 py-3 text-sm font-medium text-[#342d55] transition hover:bg-primary/6"
            >
              <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Settings className="size-4" />
              </div>
              Settings
            </Link>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="flex w-full items-center gap-3 rounded-[1rem] px-3 py-3 text-left text-sm font-medium text-[#342d55] transition hover:bg-primary/6"
            >
              <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                <LogOut className="size-4" />
              </div>
              Log out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function getInitials(fullName: string) {
  const trimmed = fullName.trim();
  if (!trimmed) {
    return "MT";
  }

  return trimmed
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
