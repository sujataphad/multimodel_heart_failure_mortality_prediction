"use client";

import React from "react";
import type { DatasetInsights } from "@/lib/types";

export function DatasetTab({ dataset }: { dataset: DatasetInsights | null }) {
  if (!dataset) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-500 shadow-sm">
        Loading dataset insights from backend…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <h3 className="mb-1 text-sm font-semibold">
          Data Provenance &amp; Synthetic Disclosure
        </h3>
        <p>{dataset.data_source_note}</p>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Total Admissions", value: dataset.total_admissions },
          {
            label: "Train / Test Split",
            value: `${dataset.train_count} / ${dataset.test_count}`,
          },
          { label: "1-Year Mortality Rate", value: `${dataset.mortality_rate}%` },
          {
            label: "Age Range (Mean)",
            value: `${dataset.age_summary.min}–${dataset.age_summary.max} (${dataset.age_summary.mean})`,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <p className="text-xs text-slate-500">{stat.label}</p>
            <p className="mt-1 text-xl font-bold text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold text-slate-800">
            Outcome &amp; Gender Counts
          </h3>
          <ul className="space-y-2 text-xs text-slate-700">
            <li className="flex justify-between">
              <span>Survived (0)</span>
              <b>{dataset.survived_count}</b>
            </li>
            <li className="flex justify-between">
              <span>Died within 1 yr (1)</span>
              <b>{dataset.died_count}</b>
            </li>
            {Object.entries(dataset.gender_counts).map(([g, c]) => (
              <li key={g} className="flex justify-between">
                <span>Gender: {g}</span>
                <b>{c}</b>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold text-slate-800">
            Missing Values in Raw EHR
          </h3>
          <ul className="space-y-2 text-xs text-slate-700">
            {Object.entries(dataset.missing_values).map(([col, cnt]) => (
              <li key={col} className="flex justify-between">
                <span>{col}</span>
                <b>{cnt} missing</b>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}