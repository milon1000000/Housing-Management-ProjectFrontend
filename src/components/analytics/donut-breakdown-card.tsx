"use client";

import type React from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutBreakdownCardProps {
  title: string;
  segments: DonutSegment[];
  emptyLabel?: string;
}

export function DonutBreakdownCard({
  title,
  segments,
  emptyLabel = "No activity",
}: DonutBreakdownCardProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const total = segments.reduce((sum, seg) => sum + Math.max(0, seg.value), 0);
  const size = 212;
  const strokeWidth = 38;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const nonZeroCount = segments.filter((s) => s.value > 0).length;
  const gapPx = nonZeroCount > 1 ? 3 : 0;

  let accumulatedOffset = 0;
  let accumulatedRatio = 0;
  const arcs = segments.map((seg, idx) => {
    const val = Math.max(0, seg.value);
    const ratio = total > 0 ? val / total : 0;
    const rawLen = ratio * circumference;
    const drawLen = val > 0 ? Math.max(0, rawLen - gapPx) : 0;
    const dashArray = `${drawLen} ${circumference}`;
    const dashOffset = -accumulatedOffset;
    const startRatio = accumulatedRatio;
    accumulatedOffset += rawLen;
    accumulatedRatio += ratio;

    return {
      ...seg,
      idx,
      startRatio,
      endRatio: accumulatedRatio,
      percentage: total > 0 ? Math.round(ratio * 100) : 0,
      dashArray,
      dashOffset,
    };
  });

  const activeSeg = hoveredIdx !== null ? arcs[hoveredIdx] : null;

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (total === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    const scale = rect.width / size;
    const innerR = (radius - strokeWidth / 2 - 4) * scale;
    const outerR = (radius + strokeWidth / 2 + 4) * scale;

    if (dist < innerR || dist > outerR) {
      setHoveredIdx(null);
      return;
    }

    // Angle normalized to start from top (12 o'clock) clockwise in [0, 1)
    let angle = Math.atan2(dy, dx) + Math.PI / 2;
    if (angle < 0) angle += Math.PI * 2;
    const norm = angle / (Math.PI * 2);

    const hit = arcs.find(
      (a) => a.value > 0 && norm >= a.startRatio && norm <= a.endRatio,
    );
    setHoveredIdx(hit ? hit.idx : null);
  };

  return (
    <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 sm:p-6 shadow-[0_2px_10px_rgba(28,100,64,0.03)] flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[#141D18] tracking-tight">
          {title}
        </h2>
      </div>

      {/* Centered Donut Ring */}
      <div className="relative flex items-center justify-center my-4">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90 overflow-visible cursor-pointer"
          role="img"
          aria-label={title}
          onMouseMove={handleSvgMouseMove}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#F2EFE8"
            strokeWidth={strokeWidth}
          />

          {total > 0 &&
            arcs.map((arc) => {
              if (arc.value <= 0) return null;
              const isHovered = hoveredIdx === arc.idx;
              return (
                <circle
                  key={arc.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={arc.dashArray}
                  strokeDashoffset={arc.dashOffset}
                  className="transition-all duration-200"
                  style={{
                    opacity: hoveredIdx === null || isHovered ? 1 : 0.45,
                  }}
                />
              );
            })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          {total === 0 ? (
            <span className="text-xs md:text-sm font-medium text-[#6B7280]">
              {emptyLabel}
            </span>
          ) : activeSeg ? (
            <>
              <span className="text-xs md:text-sm font-medium text-[#6B7280] leading-tight">
                {activeSeg.label}
              </span>
              <span className="text-lg font-bold text-[#141D18] tabular-nums leading-tight mt-0.5">
                {activeSeg.percentage}%
              </span>
              <span className="text-xs md:text-sm font-medium text-[#6B7280] tabular-nums">
                ({activeSeg.value.toLocaleString()})
              </span>
            </>
          ) : null}
        </div>
      </div>

      {/* Centered Bottom Dot Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-1">
        {arcs.map((seg) => (
          <button
            key={seg.label}
            type="button"
            onMouseEnter={() => setHoveredIdx(seg.idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            onFocus={() => setHoveredIdx(seg.idx)}
            onBlur={() => setHoveredIdx(null)}
            className={cn(
              "inline-flex items-center gap-1.5 text-xs md:text-sm font-medium transition-opacity cursor-pointer",
              hoveredIdx !== null && hoveredIdx !== seg.idx
                ? "opacity-45"
                : "opacity-100",
            )}
          >
            <span
              className="size-2.5 rounded-full shrink-0"
              style={{ backgroundColor: seg.color }}
            />
            <span className="text-[#2A332E]">{seg.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
