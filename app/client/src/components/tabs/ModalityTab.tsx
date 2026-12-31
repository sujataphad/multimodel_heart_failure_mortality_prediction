"use client";

import React from "react";
import type { MetricRow } from "@/lib/types";

export function ModalityTab({ metrics }: { metrics: MetricRow[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3 font-semibold">Modality Config</th>
            <th className="px-4 py-3 font-semibold">Features</th>
            <th className="px-4 py-3 font-semibold">5×3 CV AUROC</th>
            <th className="px-4 py-3 font-semibold">Test AUROC (95% CI)</th>
            <th className="px-4 py-3 font-semibold">AUPRC</th>
            <th className="px-4 py-3 font-semibold">F1</th>
            <th className="px-4 py-3 font-semibold">Sens.</th>
            <th className="px-4 py-3 font-semibold">Spec.</th>
            <th className="px-4 py-3 font-semibold">Brier ↓</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {metrics.map((row) => (
            <tr
              key={row.config}
              className={
                row.config === "EHR + Notes + CXR"
                  ? "bg-blue-50/50 font-medium"
                  : ""
              }
            >
              <td className="px-4 py-3 font-semibold text-slate-900">
                {row.config}
              </td>
              <td className="px-4 py-3 text-slate-600">{row.features}</td>
              <td className="px-4 py-3">
                {row.cv_auroc_mean.toFixed(3)} ± {row.cv_auroc_std.toFixed(3)}
              </td>
              <td className="px-4 py-3">
                {row.test_auroc.toFixed(3)}{" "}
                <span className="text-slate-400">
                  [{row.auroc_95ci[0]}, {row.auroc_95ci[1]}]
                </span>
              </td>
              <td className="px-4 py-3">{row.test_auprc.toFixed(3)}</td>
              <td className="px-4 py-3">{row.f1.toFixed(3)}</td>
              <td className="px-4 py-3">{row.sensitivity_recall.toFixed(3)}</td>
              <td className="px-4 py-3">{row.specificity.toFixed(3)}</td>
              <td className="px-4 py-3">{row.brier.toFixed(3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}