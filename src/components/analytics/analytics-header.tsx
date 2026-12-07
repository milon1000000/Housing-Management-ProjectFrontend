"use client";

import { RefreshCw } from "lucide-react";
import Link from "next/link";
import type React from "react";
import { useGetMe } from "@/hooks";
import { cn } from "@/lib/utils";

export interface HeroGauge {
  label: string;
  percentage: number;
  ringColor: string;
}

interface AnalyticsHeaderProps {
  fallbackName: string;
  description: string;
  gauges: [HeroGauge, HeroGauge];
  onRefresh?: () => void;
  isRefreshing?: boolean;
  primaryAction?: {
    label: string;
    href: string;
    icon?: React.ComponentType<{ className?: string }>;
  };
  alertBadge?: {
    label: string;
    href: string;
  };
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function CircularGauge({ label, percentage, ringColor }: HeroGauge) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const size = 68;
  const strokeWidth = 5.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex items-center justify-between gap-3.5 rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3 min-w-[178px] sm:min-w-[196px] backdrop-blur-[2px]">
      <span className="text-xs md:text-sm font-medium text-white/85 leading-snug max-w-[96px]">
        {label}
      </span>
      <div className="relative flex items-center justify-center shrink-0">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`${label}: ${clamped}%`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.16)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <span className="absolute text-sm font-bold text-white tabular-nums">
          {clamped}%
        </span>
      </div>
    </div>
  );
}

export function AnalyticsHeader({
  fallbackName,
  description,
  gauges,
  onRefresh,
  isRefreshing = false,
  primaryAction,
  alertBadge,
}: AnalyticsHeaderProps) {
  const { data } = useGetMe();
  const userName = data?.data?.name || fallbackName;
  const ActionIcon = primaryAction?.icon;
  const greeting = getGreeting();

  return (
    <section
      className="relative overflow-hidden rounded-2xl p-6 sm:p-7 text-white shadow-[0_8px_28px_rgba(28,100,64,0.18)]"
      style={{
        background:
          "linear-gradient(135deg, #1C6440 0%, #165134 55%, #207048 100%)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 size-72 rounded-full opacity-20"
        style={{
          background: "radial-gradient(circle, #DCEFE0 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 size-80 rounded-full opacity-15"
        style={{
          background: "radial-gradient(circle, #EBAF3E 0%, transparent 72%)",
        }}
      />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-2 max-w-xl">
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-white leading-tight">
            {greeting}, {userName}!
          </h1>
          <p className="text-xs md:text-sm text-white/80 leading-relaxed max-w-lg">
            {description}
          </p>

          {(primaryAction || onRefresh || alertBadge) && (
            <div className="pt-2 flex flex-wrap items-center gap-2">
              {primaryAction && (
                <Link
                  href={primaryAction.href}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 hover:bg-white/22 border border-white/15 px-3.5 py-1.5 text-xs md:text-sm font-medium text-white transition-colors"
                >
                  {ActionIcon && <ActionIcon className="size-3.5 md:size-4" />}
                  <span>{primaryAction.label}</span>
                </Link>
              )}

              {alertBadge && (
                <Link
                  href={alertBadge.href}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#EBAF3E]/20 hover:bg-[#EBAF3E]/30 border border-[#EBAF3E]/40 px-3.5 py-1.5 text-xs md:text-sm font-medium text-[#FBE9C4] transition-colors"
                >
                  <span className="size-1.5 rounded-full bg-[#EBAF3E]" />
                  <span>{alertBadge.label}</span>
                </Link>
              )}

              {onRefresh && (
                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={isRefreshing}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/8 hover:bg-white/15 border border-white/10 px-3.5 py-1.5 text-xs md:text-sm font-medium text-white/85 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <RefreshCw
                    className={cn(
                      "size-3.5 md:size-4",
                      isRefreshing && "animate-spin",
                    )}
                  />
                  <span>Refresh</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0">
          <CircularGauge {...gauges[0]} />
          <CircularGauge {...gauges[1]} />
        </div>
      </div>
    </section>
  );
}
