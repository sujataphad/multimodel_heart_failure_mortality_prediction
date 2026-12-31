"use client";

import React from "react";

const CARDS = [
  {
    title: "Research Objective",
    body: "Evaluate whether combining structured EHR labs/vitals, unstructured clinical notes, and Chest X-ray images improves 1-year post-discharge heart failure mortality risk prediction and calibration compared with single-modality baselines.",
  },
  {
    title: "Architecture & Preprocessing",
    body: "EHR (13 encoded features via median imputation & StandardScaler), Clinical Notes (300 TF-IDF features fit on training data only), and Chest X-rays (frozen pretrained ResNet50 2048-dim embeddings). All 7 modality combinations have dedicated Logistic Regression models to avoid zero-filling at inference.",
  },
  {
    title: "Key Limitations",
    body: "EHR and clinical notes are synthetically generated using the MIMIC-IV schema. NIH Chest X-ray images are externally sourced and not linked to the same real patients. The test split contains n = 80 admissions, so 95% bootstrap confidence intervals overlap across several models.",
  },
  {
    title: "Intended vs. Unintended Use",
    body: "Intended strictly as an academic research prototype demonstrating multimodal fusion, missing-modality routing, calibration, and explainability. Not intended for real patient triage, diagnosis, or treatment decisions without credentialed MIMIC-IV/CXR validation.",
  },
];

export function AboutTab() {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {CARDS.map((card) => (
        <div
          key={card.title}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h3 className="mb-2 text-sm font-semibold text-slate-900">
            {card.title}
          </h3>
          <p className="text-xs leading-relaxed text-slate-600">{card.body}</p>
        </div>
      ))}
    </div>
  );
}