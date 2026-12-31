"use client";

import React from "react";

interface RiskGaugeProps {
  value: number | null;
  tier: string | null;
}

export function RiskGauge({ value, tier }: RiskGaugeProps) {
  const clamped = value === null ? 0 : Math.min(Math.max(value, 0), 100);
  const radius = 70;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    value === null
      ? "#cbd5e1"
      : clamped < 20
        ? "#10b981"
        : clamped < 40
          ? "#f59e0b"
          : "#ef4444";

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 180 105" className="w-48 overflow-visible">
        <path
          d="M 20 90 A 70 70 0 0 1 160 90"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M 20 90 A 70 70 0 0 1 160 90"
          fill="none"
          stroke={strokeColor}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-700 ease-out"
        />
        <text
          x="90"
          y="74"
          textAnchor="middle"
          className="fill-slate-900 text-3xl font-bold tracking-tight"
        >
          {value !== null ? `${value.toFixed(1)}%` : "—%"}
        </text>
        <text
          x="90"
          y="94"
          textAnchor="middle"
          className="fill-slate-500 text-[10px] font-medium uppercase tracking-wider"
        >
          {tier ? `${tier} Risk Tier` : "1-Year Risk"}
        </text>
      </svg>
      <div className="mt-1 flex items-center gap-3 text-[10px] text-slate-400">
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> Low &lt;20%
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-amber-500" /> Mod 20–39%
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-rose-500" /> High ≥40%
        </span>
      </div>
    </div>
  );
}