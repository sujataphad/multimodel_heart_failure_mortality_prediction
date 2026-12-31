"use client";

import React from "react";
import { History, Trash2 } from "lucide-react";
import type { HistoryEntry } from "@/lib/types";
import { riskBadgeClass } from "@/lib/constants";

interface HistoryTableProps {
  history: HistoryEntry[];
  onClear: () => void;
}

export function HistoryTable({ history, onClear }: HistoryTableProps) {
  if (history.length === 0) return null;

  return (
    <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm print:hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-blue-600" />
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
            Recent Demo Runs ({history.length})
          </h3>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
        >
          <Trash2 className="h-3 w-3" /> Clear History
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-[11px] font-semibold text-slate-500">
            <tr>
              <th className="px-4 py-2.5">Time</th>
              <th className="px-4 py-2.5">Patient</th>
              <th className="px-4 py-2.5">Modalities Used</th>
              <th className="px-4 py-2.5">Selected Model</th>
              <th className="px-4 py-2.5 text-right">1-Yr Risk</th>
              <th className="px-4 py-2.5 text-right">Tier</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {history.map((item) => (
              <tr key={item.id} className="transition hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px] text-slate-500">
                  {item.timestamp}
                </td>
                <td className="whitespace-nowrap px-4 py-2.5 font-medium text-slate-800">
                  {item.patientLabel}
                </td>
                <td className="px-4 py-2.5">
                  <div className="flex flex-wrap gap-1">
                    {item.activeModalities.map((m) => (
                      <span
                        key={m}
                        className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-2.5 text-slate-700">
                  {item.recommendedModel}
                </td>
                <td className="whitespace-nowrap px-4 py-2.5 text-right font-bold tabular-nums text-slate-900">
                  {item.probability.toFixed(1)}%
                </td>
                <td className="whitespace-nowrap px-4 py-2.5 text-right">
                  <span
                    className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${riskBadgeClass(
                      item.riskTier
                    )}`}
                  >
                    {item.riskTier}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}