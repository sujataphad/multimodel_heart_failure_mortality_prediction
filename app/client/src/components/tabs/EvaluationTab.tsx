"use client";

import React from "react";

const PLOTS = [
  { title: "ROC Curve Comparison", src: "/plots/roc_comparison.png" },
  { title: "Precision-Recall Curves", src: "/plots/pr_comparison.png" },
  { title: "Calibration Curve (Reliability Diagram)", src: "/plots/calibration_curve.png" },
  { title: "Decision Curve Analysis (Net Benefit)", src: "/plots/decision_curve.png" },
  { title: "Confusion Matrix (Trimodal Fusion)", src: "/plots/confusion_matrix.png" },
  { title: "SHAP Feature Importance (EHR)", src: "/plots/shap_ehr_summary.png" },
];

export function EvaluationTab() {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {PLOTS.map((plot) => (
        <div
          key={plot.src}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <h3 className="mb-3 text-sm font-semibold text-slate-800">
            {plot.title}
          </h3>
          <img
            src={plot.src}
            alt={plot.title}
            className="w-full rounded-xl border border-slate-100"
          />
        </div>
      ))}
    </div>
  );
}