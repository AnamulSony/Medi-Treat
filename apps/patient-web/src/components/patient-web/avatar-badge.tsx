"use client";

import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

type AvatarBadgeProps = {
  initials: string;
  size?: "sm" | "md";
  className?: string;
  badgeClassName?: string;
};

const avatarSizeStyles = {
  sm: {
    wrapper: "size-8 text-[11px]",
    badge: "size-3.5",
    icon: "size-2",
  },
  md: {
    wrapper: "size-11 text-sm",
    badge: "size-4.5",
    icon: "size-2.5",
  },
} as const;

export function AvatarBadge({
  initials,
  size = "md",
  className,
  badgeClassName,
}: AvatarBadgeProps) {
  const styles = avatarSizeStyles[size];

  return (
    <div className={cn("relative inline-flex shrink-0", styles.wrapper, className)}>
      <div className="flex h-full w-full items-center justify-center rounded-full bg-primary font-semibold text-white shadow-[0_18px_36px_-18px_rgba(109,88,228,0.82)]">
        {initials}
      </div>
      <span
        className={cn(
          "absolute bottom-0 right-0 flex -translate-y-[2px] translate-x-[2px] items-center justify-center rounded-full border-2 border-white bg-[#28c76f] text-white shadow-sm",
          styles.badge,
          badgeClassName,
        )}
      >
        <Check className={styles.icon} />
      </span>
    </div>
  );
}
