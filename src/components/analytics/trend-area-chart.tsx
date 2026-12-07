"use client";

import { ChevronDown, TrendingUp } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

export interface TrendPoint {
  label: string;
  primary: number;
  secondary: number;
}

export interface TrendSeriesView {
  key: string;
  label: string;
  primaryName: string;
  secondaryName: string;
  points: TrendPoint[];
  valuePrefix?: string;
}

interface TrendAreaChartCardProps {
  title: string;
  views: TrendSeriesView[];
}

function buildSmoothPath(coords: { x: number; y: number }[]) {
  if (coords.length === 0) return "";
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;

  let path = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[Math.max(i - 1, 0)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(i + 2, coords.length - 1)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
}

function formatAxisTick(value: number, prefix = ""): string {
  if (value === 0) return `${prefix}0`;
  if (value >= 1_000_000) return `${prefix}${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000)
    return `${prefix}${(value / 1_000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
  return `${prefix}${Math.round(value)}`;
}

export function TrendAreaChartCard({ title, views }: TrendAreaChartCardProps) {
  const uid = useId();
  const [selectedViewKey, setSelectedViewKey] = useState<string>(
    views[0]?.key ?? "default",
  );
  const [menuOpen, setMenuOpen] = useState(false);

  const activeView = views.find((v) => v.key === selectedViewKey) ?? views[0];

  const points = activeView?.points ?? [];
  const defaultFocusIdx =
    points.length > 0
      ? points.reduce(
          (bestIdx, item, idx, arr) =>
            item.primary >= arr[bestIdx].primary ? idx : bestIdx,
          Math.floor(points.length / 2),
        )
      : 0;

  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const activeIdx =
    hoverIdx !== null && hoverIdx < points.length ? hoverIdx : defaultFocusIdx;

  // SVG coordinate system with generous margins for md:text-sm (14px) axis labels
  const svgW = 620;
  const svgH = 244;
  const padLeft = 58;
  const padRight = 24;
  const padTop = 26;
  const padBottom = 34;
  const chartW = svgW - padLeft - padRight;
  const chartH = svgH - padTop - padBottom;

  const allValues = points.flatMap((p) => [p.primary, p.secondary]);
  const rawMax = Math.max(...allValues, 10);
  const niceMax = Math.ceil((rawMax * 1.18) / 5) * 5 || 10;
  const tickCount = 4;
  const yTicks = Array.from({ length: tickCount + 1 }, (_, i) => ({
    value: Math.round((niceMax / tickCount) * (tickCount - i)),
    y: padTop + (i / tickCount) * chartH,
  }));

  const stepX = points.length > 1 ? chartW / (points.length - 1) : 0;

  const primaryCoords = points.map((p, idx) => ({
    x: points.length > 1 ? padLeft + idx * stepX : padLeft + chartW / 2,
    y: padTop + chartH - (p.primary / niceMax) * chartH,
  }));

  const secondaryCoords = points.map((p, idx) => ({
    x: points.length > 1 ? padLeft + idx * stepX : padLeft + chartW / 2,
    y: padTop + chartH - (p.secondary / niceMax) * chartH,
  }));

  const primaryLine = buildSmoothPath(primaryCoords);
  const secondaryLine = buildSmoothPath(secondaryCoords);

  const primaryArea =
    primaryCoords.length > 0
      ? `${primaryLine} L ${primaryCoords[primaryCoords.length - 1].x.toFixed(2)} ${(padTop + chartH).toFixed(2)} L ${primaryCoords[0].x.toFixed(2)} ${(padTop + chartH).toFixed(2)} Z`
      : "";

  const secondaryArea =
    secondaryCoords.length > 0
      ? `${secondaryLine} L ${secondaryCoords[secondaryCoords.length - 1].x.toFixed(2)} ${(padTop + chartH).toFixed(2)} L ${secondaryCoords[0].x.toFixed(2)} ${(padTop + chartH).toFixed(2)} Z`
      : "";

  const activePrimary = primaryCoords[activeIdx];
  const activeSecondary = secondaryCoords[activeIdx];
  const activePoint = points[activeIdx];
  const prefix = activeView?.valuePrefix ?? "";

  const tooltipLeftPct = activePrimary
    ? Math.min(80, Math.max(20, (activePrimary.x / svgW) * 100))
    : 50;
  const tooltipTopPct = activePrimary
    ? Math.max(
        4,
        ((Math.min(activePrimary.y, activeSecondary?.y ?? activePrimary.y) -
          18) /
          svgH) *
          100,
      )
    : 20;

  return (
    <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 sm:p-6 shadow-[0_2px_10px_rgba(28,100,64,0.03)] flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="text-base font-bold text-[#141D18] tracking-tight">
          {title}
        </h2>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DEC9] bg-white hover:bg-[#FAF7F0] px-3 py-1.5 text-xs md:text-sm font-medium text-[#243029] transition-colors cursor-pointer"
          >
            <TrendingUp className="size-3.5 md:size-4 text-[#1C6440]" />
            <span>{activeView?.label}</span>
            {views.length > 1 && (
              <ChevronDown className="size-3.5 md:size-4 text-[#6B7280]" />
            )}
          </button>

          {menuOpen && views.length > 1 && (
            <div className="absolute right-0 mt-1.5 w-44 rounded-xl border border-[#EBE5D8] bg-white py-1 shadow-lg z-20">
              {views.map((view) => (
                <button
                  key={view.key}
                  type="button"
                  onClick={() => {
                    setSelectedViewKey(view.key);
                    setHoverIdx(null);
                    setMenuOpen(false);
                  }}
                  className={cn(
                    "w-full text-left px-3 py-1.5 text-xs md:text-sm font-medium transition-colors cursor-pointer",
                    view.key === activeView.key
                      ? "bg-[#DCEFE0]/70 text-[#1C6440] font-semibold"
                      : "text-[#374151] hover:bg-[#FAF7F0]",
                  )}
                >
                  {view.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Interactive Chart Container */}
      <div className="relative w-full select-none">
        {activePoint && activePrimary && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full transition-all duration-200"
            style={{
              left: `${tooltipLeftPct}%`,
              top: `${Math.max(16, tooltipTopPct)}%`,
            }}
          >
            <div className="rounded-lg bg-[#1A241E] text-white px-3 py-1.5 shadow-lg text-xs md:text-sm whitespace-nowrap border border-white/10">
              <div className="font-semibold text-white/90 mb-0.5">
                {activePoint.label}
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-[#DCEFE0] ring-1 ring-[#1C6440]" />
                  <span className="text-white/75">
                    {activeView.primaryName}:
                  </span>
                  <span className="font-bold tabular-nums">
                    {prefix}
                    {activePoint.primary.toLocaleString()}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-[#EBAF3E]" />
                  <span className="text-white/75">
                    {activeView.secondaryName}:
                  </span>
                  <span className="font-bold tabular-nums">
                    {prefix}
                    {activePoint.secondary.toLocaleString()}
                  </span>
                </span>
              </div>
            </div>
            <div className="mx-auto size-2 rotate-45 bg-[#1A241E] -mt-1" />
          </div>
        )}

        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label={title}
        >
          <defs>
            <linearGradient
              id={`${uid}-grad-primary`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#DCEFE0" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#DCEFE0" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient
              id={`${uid}-grad-secondary`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#FBE9C4" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#FBE9C4" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {yTicks.map((tick) => (
            <g key={tick.y}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={svgW - padRight}
                y2={tick.y}
                stroke="#EFECE4"
                strokeWidth="1"
              />
              <text
                x={padLeft - 10}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-[#6B7280] text-[11px] md:text-sm font-medium tabular-nums"
              >
                {formatAxisTick(tick.value, prefix)}
              </text>
            </g>
          ))}

          {activePrimary && (
            <rect
              x={activePrimary.x - 14}
              y={padTop}
              width={28}
              height={chartH}
              rx={6}
              fill="#F4DAD5"
              fillOpacity={0.32}
            />
          )}

          {secondaryArea && (
            <path d={secondaryArea} fill={`url(#${uid}-grad-secondary)`} />
          )}
          {primaryArea && (
            <path d={primaryArea} fill={`url(#${uid}-grad-primary)`} />
          )}

          {secondaryLine && (
            <path
              d={secondaryLine}
              fill="none"
              stroke="#EBAF3E"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {primaryLine && (
            <path
              d={primaryLine}
              fill="none"
              stroke="#1C6440"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {activeSecondary && (
            <circle
              cx={activeSecondary.x}
              cy={activeSecondary.y}
              r={4.5}
              fill="#EBAF3E"
              stroke="#FFFFFF"
              strokeWidth={2}
            />
          )}
          {activePrimary && (
            <circle
              cx={activePrimary.x}
              cy={activePrimary.y}
              r={5.5}
              fill="#1C6440"
              stroke="#FFFFFF"
              strokeWidth={2.5}
            />
          )}

          {points.map((pt, idx) => {
            const cx = primaryCoords[idx]?.x ?? padLeft;
            const isFocused = idx === activeIdx;
            return (
              <text
                key={pt.label}
                x={cx}
                y={svgH - 6}
                textAnchor="middle"
                className={cn(
                  "text-[11px] md:text-sm transition-colors pointer-events-none",
                  isFocused
                    ? "fill-[#1C6440] font-semibold"
                    : "fill-[#6B7280] font-medium",
                )}
              >
                {pt.label}
              </text>
            );
          })}
        </svg>

        {/* Native accessible HTML button hit targets aligned over each point */}
        <div
          className="absolute inset-y-0 flex"
          style={{
            left: `${(padLeft / svgW) * 100}%`,
            right: `${(padRight / svgW) * 100}%`,
          }}
        >
          {points.map((pt, idx) => (
            <button
              key={pt.label}
              type="button"
              aria-label={`${pt.label}: ${activeView.primaryName} ${prefix}${pt.primary.toLocaleString()}, ${activeView.secondaryName} ${prefix}${pt.secondary.toLocaleString()}`}
              onMouseEnter={() => setHoverIdx(idx)}
              onFocus={() => setHoverIdx(idx)}
              onClick={() => setHoverIdx(idx)}
              className="flex-1 h-full bg-transparent cursor-pointer focus:outline-none"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
