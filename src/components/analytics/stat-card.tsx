import Link from "next/link";
import type React from "react";
import { useId } from "react";
import { cn } from "@/lib/utils";

export type StatCardTone = "green" | "coral" | "blue" | "amber";

interface StatCardProps {
  title: string;
  value: string | number;
  subLabel: string;
  subTone?: "positive" | "negative" | "amber" | "blue" | "neutral";
  icon: React.ComponentType<{ className?: string }>;
  tone: StatCardTone;
  visual?: "sparkline" | "bars";
  sparklinePoints?: number[];
  barValues?: number[];
  href?: string;
}

const tonePalette: Record<
  StatCardTone,
  {
    badgeBg: string;
    badgeText: string;
    stroke: string;
    fill: string;
  }
> = {
  green: {
    badgeBg: "#DCEFE0",
    badgeText: "#1C6440",
    stroke: "#1C6440",
    fill: "#DCEFE0",
  },
  coral: {
    badgeBg: "#F4DAD5",
    badgeText: "#DF6153",
    stroke: "#DF6153",
    fill: "#F4DAD5",
  },
  blue: {
    badgeBg: "#DCEAF8",
    badgeText: "#5E99D1",
    stroke: "#5E99D1",
    fill: "#DCEAF8",
  },
  amber: {
    badgeBg: "#FBE9C4",
    badgeText: "#EBAF3E",
    stroke: "#EBAF3E",
    fill: "#FBE9C4",
  },
};

const subToneClass: Record<NonNullable<StatCardProps["subTone"]>, string> = {
  positive: "text-[#1C6440]",
  negative: "text-[#DF6153]",
  amber: "text-[#B87D14]",
  blue: "text-[#427AB1]",
  neutral: "text-[#6B7280]",
};

function buildSparklinePaths(points: number[], width: number, height: number) {
  const safe = points.length >= 2 ? points : [10, 14, 12, 18, 16, 24];
  const min = Math.min(...safe);
  const max = Math.max(...safe);
  const range = max - min || 1;
  const padY = 4;
  const usableH = height - padY * 2;

  const coords = safe.map((val, idx) => {
    const x = (idx / (safe.length - 1)) * width;
    const y = padY + usableH - ((val - min) / range) * usableH;
    return { x, y };
  });

  let line = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const curr = coords[i];
    const next = coords[i + 1];
    const cx = ((curr.x + next.x) / 2).toFixed(1);
    line += ` C ${cx} ${curr.y.toFixed(1)}, ${cx} ${next.y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
  }

  const area = `${line} L ${width} ${height} L 0 ${height} Z`;
  return { line, area };
}

function MiniSparkline({
  points,
  stroke,
  fill,
}: {
  points: number[];
  stroke: string;
  fill: string;
}) {
  const gradId = useId();
  const width = 68;
  const height = 30;
  const { line, area } = buildSparklinePaths(points, width, height);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={fill} stopOpacity="0.95" />
          <stop offset="100%" stopColor={fill} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradId})`} />
      <path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const barColors = ["#DCEFE0", "#5E99D1", "#1C6440", "#DF6153", "#EBAF3E"];

function MiniBars({ values }: { values: number[] }) {
  const safe = values.length >= 4 ? values.slice(0, 5) : [45, 72, 95, 58, 82];
  const max = Math.max(...safe, 1);

  return (
    <div className="flex items-end gap-1.5 h-8 shrink-0" aria-hidden="true">
      {safe.map((val, idx) => {
        const pct = Math.max(20, Math.round((val / max) * 100));
        return (
          <span
            key={barColors[idx % barColors.length]}
            className="w-[7px] rounded-t-[3px] transition-all duration-300"
            style={{
              height: `${pct}%`,
              backgroundColor: barColors[idx % barColors.length],
            }}
          />
        );
      })}
    </div>
  );
}

export function StatCard({
  title,
  value,
  subLabel,
  subTone = "neutral",
  icon: Icon,
  tone,
  visual = "sparkline",
  sparklinePoints,
  barValues,
  href,
}: StatCardProps) {
  const palette = tonePalette[tone];
  const defaultPoints =
    tone === "coral" ? [32, 34, 28, 30, 22, 18] : [14, 22, 19, 29, 27, 38];

  const card = (
    <div
      className={cn(
        "group rounded-2xl border border-[#EBE5D8] bg-white p-5 transition-all duration-200",
        "shadow-[0_2px_10px_rgba(28,100,64,0.03)]",
        href &&
          "hover:shadow-[0_8px_22px_rgba(28,100,64,0.08)] hover:-translate-y-0.5 hover:border-[#D6CFC0]",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs md:text-sm font-medium text-[#2A332E] truncate">
          {title}
        </span>
        <div
          className="flex size-7 items-center justify-center rounded-lg shrink-0 transition-transform duration-200 group-hover:scale-105"
          style={{
            backgroundColor: palette.badgeBg,
            color: palette.badgeText,
          }}
        >
          <Icon className="size-3.5" />
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="text-[26px] font-bold tracking-tight text-[#141D18] tabular-nums leading-none truncate">
          {value}
        </div>

        {visual === "bars" ? (
          <MiniBars values={barValues ?? [45, 72, 95, 58, 82]} />
        ) : (
          <MiniSparkline
            points={sparklinePoints ?? defaultPoints}
            stroke={palette.stroke}
            fill={palette.fill}
          />
        )}
      </div>

      <p
        className={cn(
          "mt-2.5 text-xs md:text-sm font-medium truncate",
          subToneClass[subTone],
        )}
      >
        {subLabel}
      </p>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block focus:outline-none">
        {card}
      </Link>
    );
  }

  return card;
}
