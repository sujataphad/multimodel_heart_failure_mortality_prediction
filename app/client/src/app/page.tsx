"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  FileText,
  Image as ImageIcon,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  BarChart3,
  Upload,
  Database,
  BookOpen,
  Printer,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";

interface FactorContribution {
  feature: string;
  impact: number;
  direction: "increases_risk" | "decreases_risk";
}

interface PredictionResult {
  model_version: string;
  timestamp: string;
  recommended_model: string;
  primary_probability: number;
  risk_tier: "Low" | "Moderate" | "High";
  risk_thresholds: { low: string; moderate: string; high: string };
  explanation: string;
  active_modalities: string[];
  missing_modalities: string[];
  model_comparison: {
    ehr_only: number;
    notes_only: number | null;
    cxr_only: number | null;
    ehr_notes: number | null;
    ehr_cxr: number | null;
    trimodal_fusion: number | null;
  };
  top_ehr_factors: FactorContribution[];
  disclaimer: string;
}

interface MetricRow {
  config: string;
  features: number;
  threshold: number;
  cv_auroc_mean: number;
  cv_auroc_std: number;
  test_auroc: number;
  auroc_95ci: [number, number];
  test_auprc: number;
  auprc_95ci: [number, number];
  f1: number;
  precision: number;
  sensitivity_recall: number;
  specificity: number;
  brier: number;
  n_test: number;
}

interface DatasetInsights {
  total_admissions: number;
  train_count: number;
  test_count: number;
  survived_count: number;
  died_count: number;
  mortality_rate: number;
  gender_counts: Record<string, number>;
  age_summary: { min: number; mean: number; max: number };
  missing_values: Record<string, number>;
  modalities: Record<string, number>;
  data_source_note: string;
}

type TabKey = "predict" | "evaluation" | "modality" | "dataset" | "about";

const SAMPLE_PATIENTS = {
  low: {
    age: "56",
    gender: "F",
    creatinine: "0.9",
    nt_probnp: "650",
    ejection_fraction: "52",
    sodium: "140",
    hemoglobin: "13.4",
    heart_rate: "74",
    systolic_bp: "128",
    diabetes: 0,
    hypertension: 1,
    ckd: 0,
    note_text:
      "Patient reports mild fatigue on heavy exertion. No orthopnea or lower extremity edema. Lungs clear to auscultation bilaterally. Stable on oral diuretics and beta-blocker.",
  },
  moderate: {
    age: "69",
    gender: "M",
    creatinine: "1.5",
    nt_probnp: "2900",
    ejection_fraction: "36",
    sodium: "136",
    hemoglobin: "11.9",
    heart_rate: "89",
    systolic_bp: "114",
    diabetes: 1,
    hypertension: 1,
    ckd: 0,
    note_text:
      "Admitted with worsening dyspnea on exertion and trace pedal edema. Mild bibasilar crackles noted. NT-proBNP elevated at 2900 pg/mL. Responded moderately to IV furosemide.",
  },
  high: {
    age: "81",
    gender: "M",
    creatinine: "2.4",
    nt_probnp: "9400",
    ejection_fraction: "22",
    sodium: "130",
    hemoglobin: "10.1",
    heart_rate: "106",
    systolic_bp: "94",
    diabetes: 1,
    hypertension: 1,
    ckd: 1,
    note_text:
      "Severe acute decompensated heart failure with orthopnea, elevated JVP, and bilateral pleural effusions. Hypotensive with worsening renal function and hyponatremia. High risk for 1-year mortality.",
  },
};

const API_BASE = "http://127.0.0.1:8000";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("predict");

  const [ehr, setEhr] = useState(SAMPLE_PATIENTS.moderate);
  const [useNotes, setUseNotes] = useState(true);
  const [useCxr, setUseCxr] = useState(true);
  const [cxrFile, setCxrFile] = useState<File | null>(null);
  const [cxrPreview, setCxrPreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);

  const [metrics, setMetrics] = useState<MetricRow[]>([]);
  const [dataset, setDataset] = useState<DatasetInsights | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/analytics/metrics`)
      .then((r) => r.json())
      .then((d) => setMetrics(d.models || []))
      .catch(() => {});

    fetch(`${API_BASE}/analytics/dataset`)
      .then((r) => r.json())
      .then((d) => setDataset(d))
      .catch(() => {});
  }, []);

  const loadSample = (key: "low" | "moderate" | "high") => {
    setEhr(SAMPLE_PATIENTS[key]);
    setResult(null);
    setError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setCxrFile(file);
    setCxrPreview(file ? URL.createObjectURL(file) : null);
  };

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      Object.entries(ehr).forEach(([k, v]) => formData.append(k, String(v)));
      formData.append("use_notes", String(useNotes));
      formData.append("use_cxr", String(useCxr));
      if (useCxr && cxrFile) formData.append("cxr_image", cxrFile);

      const res = await fetch(`${API_BASE}/predict`, { method: "POST", body: formData });
      if (!res.ok) throw new Error(`API error (${res.status}): Check FastAPI logs.`);
      const data: PredictionResult = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach backend.");
    } finally {
      setLoading(false);
    }
  };

  const riskBadgeClass = (tier: string) => {
    if (tier === "Low") return "bg-emerald-100 text-emerald-800 border-emerald-200";
    if (tier === "Moderate") return "bg-amber-100 text-amber-800 border-amber-200";
    return "bg-rose-100 text-rose-800 border-rose-200";
  };

  const barColor = (val: number) => {
    if (val < 20) return "bg-emerald-500";
    if (val < 40) return "bg-amber-500";
    return "bg-rose-500";
  };

  const maxImpact = result
    ? Math.max(...result.top_ehr_factors.map((f) => Math.abs(f.impact)), 0.1)
    : 1;

  const navItems: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "predict", label: "Patient Predictor", icon: <Sparkles className="h-4 w-4" /> },
    { key: "evaluation", label: "Evaluation & SHAP", icon: <BarChart3 className="h-4 w-4" /> },
    { key: "modality", label: "Modality Analysis", icon: <TrendingUp className="h-4 w-4" /> },
    { key: "dataset", label: "Dataset Insights", icon: <Database className="h-4 w-4" /> },
    { key: "about", label: "About the Model", icon: <BookOpen className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight text-slate-900">
                Heart Failure Mortality Risk Predictor
              </h1>
              <p className="text-xs text-slate-500">
                Multimodal Early Fusion (EHR + Notes + CXR) · Research Prototype v2.0
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === item.key
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Research Prototype Disclaimer Banner */}
      <div className="border-b border-amber-200 bg-amber-50/80 px-6 py-2 text-center text-xs text-amber-900 print:hidden">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          Research Prototype Only: Trained on synthetic EHR/notes (MIMIC-IV schema) and unlinked NIH Chest X-ray proxy images. Not validated for clinical decisions.
        </span>
      </div>

      <main className="mx-auto max-w-7xl px-6 py-6">
        {/* TAB 1: PATIENT PREDICTOR */}
        {activeTab === "predict" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handlePredict} className="space-y-5 lg:col-span-7 print:hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <span className="text-sm font-medium text-slate-700">Quick Load Demo Patient:</span>
                <div className="flex gap-2">
                  {(["low", "moderate", "high"] as const).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => loadSample(tier)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize ${
                        tier === "low"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          : tier === "moderate"
                          ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                          : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                      }`}
                    >
                      {tier} Risk
                    </button>
                  ))}
                </div>
              </div>

              {/* EHR Section */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-blue-600" />
                    <h2 className="text-sm font-semibold text-slate-800">1. Structured EHR Labs & Vitals</h2>
                  </div>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                    Always Active
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {[
                    { key: "age", label: "Age (yrs)" },
                    { key: "creatinine", label: "Creatinine (mg/dL)" },
                    { key: "nt_probnp", label: "NT-proBNP (pg/mL)" },
                    { key: "ejection_fraction", label: "Ejection Fraction (%)" },
                    { key: "sodium", label: "Sodium (mEq/L)" },
                    { key: "hemoglobin", label: "Hemoglobin (g/dL)" },
                    { key: "heart_rate", label: "Heart Rate (bpm)" },
                    { key: "systolic_bp", label: "Systolic BP (mmHg)" },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="mb-1 block text-xs font-medium text-slate-600">{field.label}</label>
                      <input
                        type="number"
                        step="any"
                        required
                        value={ehr[field.key as keyof typeof ehr]}
                        onChange={(e) => setEhr({ ...ehr, [field.key]: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Gender</label>
                    <select
                      value={ehr.gender}
                      onChange={(e) => setEhr({ ...ehr, gender: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
                    >
                      <option value="M">Male (M)</option>
                      <option value="F">Female (F)</option>
                    </select>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-4 border-t border-slate-100 pt-3">
                  {[
                    { key: "diabetes", label: "Diabetes" },
                    { key: "hypertension", label: "Hypertension" },
                    { key: "ckd", label: "Chronic Kidney Disease (CKD)" },
                  ].map((c) => (
                    <label key={c.key} className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={ehr[c.key as keyof typeof ehr] === 1}
                        onChange={(e) => setEhr({ ...ehr, [c.key]: e.target.checked ? 1 : 0 })}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600"
                      />
                      {c.label}
                    </label>
                  ))}
                </div>
              </section>

              {/* Notes Section */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-amber-600" />
                    <h2 className="text-sm font-semibold text-slate-800">2. Clinical Note (TF-IDF)</h2>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
                    <input type="checkbox" checked={useNotes} onChange={(e) => setUseNotes(e.target.checked)} className="h-4 w-4" />
                    Include Notes
                  </label>
                </div>
                <textarea
                  rows={3}
                  disabled={!useNotes}
                  value={ehr.note_text}
                  onChange={(e) => setEhr({ ...ehr, note_text: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-400"
                />
              </section>

              {/* CXR Section */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="h-4 w-4 text-emerald-600" />
                    <h2 className="text-sm font-semibold text-slate-800">3. Chest X-ray Image (ResNet50)</h2>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
                    <input type="checkbox" checked={useCxr} onChange={(e) => setUseCxr(e.target.checked)} className="h-4 w-4" />
                    Include CXR
                  </label>
                </div>
                <div className="flex items-center gap-4">
                  <label
                    className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-4 text-sm transition ${
                      useCxr
                        ? "border-slate-300 bg-slate-50 text-slate-600 hover:border-emerald-400"
                        : "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                    }`}
                  >
                    <Upload className="h-4 w-4" />
                    <span>{cxrFile ? cxrFile.name : "Upload PNG / JPG Chest X-ray"}</span>
                    <input type="file" accept="image/png, image/jpeg" disabled={!useCxr} onChange={handleFileChange} className="hidden" />
                  </label>
                  {cxrPreview && useCxr && (
                    <img src={cxrPreview} alt="CXR preview" className="h-16 w-16 rounded-lg border object-cover" />
                  )}
                </div>
              </section>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
              >
                <Layers className="h-4 w-4" />
                {loading ? "Running Dedicated Model..." : "Predict 1-Year Mortality Risk"}
              </button>
              {error && (
                <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}
            </form>

            {/* RIGHT PANEL: Results, Comparison, Explainability, Summary */}
            <div className="space-y-5 lg:col-span-5 print:col-span-12">
              {!result ? (
                <div className="flex min-h-[380px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                  <Layers className="mb-3 h-10 w-10 text-slate-300" />
                  <h3 className="text-base font-semibold text-slate-700">Ready for Prediction</h3>
                  <p className="mt-1 max-w-xs text-xs text-slate-500">
                    The backend automatically routes your input to the exact dedicated model trained for the active modality combination (no zero-filling).
                  </p>
                </div>
              ) : (
                <>
                  {/* Primary Prediction Card */}
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Selected Dedicated Model
                        </p>
                        <h3 className="mt-0.5 text-sm font-semibold text-slate-900">{result.recommended_model}</h3>
                        <p className="text-[11px] text-slate-400">Version: {result.model_version}</p>
                      </div>
                      <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${riskBadgeClass(result.risk_tier)}`}>
                        {result.risk_tier} Risk
                      </span>
                    </div>

                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-5xl font-bold tracking-tight text-slate-900">
                        {result.primary_probability.toFixed(1)}%
                      </span>
                      <span className="text-xs text-slate-500">1-year mortality estimate</span>
                    </div>

                    <p className="mt-2 text-[11px] text-slate-500">
                      Thresholds — Low: <b>{result.risk_thresholds.low}</b> · Moderate: <b>{result.risk_thresholds.moderate}</b> · High: <b>{result.risk_thresholds.high}</b>
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {result.active_modalities.map((m) => (
                        <span key={m} className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" /> {m} Active
                        </span>
                      ))}
                      {result.missing_modalities.map((m) => (
                        <span key={m} className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                          <AlertTriangle className="h-3 w-3" /> {m} Unavailable
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Why This Patient Is at Risk? (EHR Contributions) */}
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 className="mb-1 text-sm font-semibold text-slate-900">Why This Patient Is at Risk?</h3>
                    <p className="mb-3 text-[11px] text-slate-500">
                      Top EHR feature contributions from the trained Logistic Regression model (red increases risk, green decreases risk).
                    </p>
                    <div className="space-y-2.5">
                      {result.top_ehr_factors.map((f) => {
                        const widthPct = Math.round((Math.abs(f.impact) / maxImpact) * 100);
                        const inc = f.direction === "increases_risk";
                        return (
                          <div key={f.feature} className="text-xs">
                            <div className="mb-0.5 flex justify-between">
                              <span className="font-medium text-slate-700">{f.feature}</span>
                              <span className={inc ? "font-semibold text-rose-600" : "font-semibold text-emerald-600"}>
                                {f.impact > 0 ? `+${f.impact.toFixed(2)}` : f.impact.toFixed(2)}
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full rounded-full ${inc ? "bg-rose-500" : "bg-emerald-500"}`}
                                style={{ width: `${widthPct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dedicated Model Comparison */}
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 className="mb-3 text-sm font-semibold text-slate-900">Available Dedicated Model Scores</h3>
                    <div className="space-y-3">
                      {[
                        { label: "EHR + Notes + CXR", val: result.model_comparison.trimodal_fusion },
                        { label: "EHR + Notes", val: result.model_comparison.ehr_notes },
                        { label: "EHR + CXR", val: result.model_comparison.ehr_cxr },
                        { label: "EHR Only", val: result.model_comparison.ehr_only },
                        { label: "Notes Only", val: result.model_comparison.notes_only },
                        { label: "CXR Only", val: result.model_comparison.cxr_only },
                      ].map((item) => {
                        const isSelected = result.recommended_model === item.label;
                        return (
                          <div key={item.label}>
                            <div className="mb-1 flex items-center justify-between text-xs">
                              <span className={isSelected ? "font-semibold text-blue-700" : "font-medium text-slate-700"}>
                                {item.label} {isSelected && "★"}
                              </span>
                              <span className={item.val !== null ? "font-semibold text-slate-900" : "italic text-slate-400"}>
                                {item.val !== null ? `${item.val.toFixed(1)}%` : "Unavailable"}
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                              {item.val !== null && (
                                <div
                                  className={`h-full rounded-full ${barColor(item.val)}`}
                                  style={{ width: `${Math.min(item.val, 100)}%` }}
                                />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Explanation & Print Summary */}
                  <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                    <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-blue-800">
                      Model Selection Rationale
                    </h3>
                    <p className="text-xs leading-relaxed text-blue-950">{result.explanation}</p>
                    <p className="mt-2 border-t border-blue-200/70 pt-2 text-[11px] text-blue-800/80">
                      {result.disclaimer}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 print:hidden"
                  >
                    <Printer className="h-4 w-4" />
                    Export Patient Summary (Print / PDF)
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: EVALUATION & SHAP */}
        {activeTab === "evaluation" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">Held-Out Test Evaluation & Explainability (n = 80)</h2>
              <p className="mt-1 text-xs text-slate-500">
                Includes ROC, Precision-Recall, Calibration, Confusion Matrix, Decision Curve Analysis (Net Benefit), and SHAP Summary plots.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {[
                { title: "ROC Curve Comparison", src: "/plots/roc_comparison.png" },
                { title: "Precision-Recall Curves", src: "/plots/pr_comparison.png" },
                { title: "Calibration Curve (Reliability Diagram)", src: "/plots/calibration_curve.png" },
                { title: "Decision Curve Analysis (Net Benefit)", src: "/plots/decision_curve.png" },
                { title: "Confusion Matrix (Trimodal Fusion)", src: "/plots/confusion_matrix.png" },
                { title: "SHAP Feature Importance (EHR)", src: "/plots/shap_ehr_summary.png" },
              ].map((plot) => (
                <div key={plot.src} className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <h3 className="mb-3 text-sm font-semibold text-slate-800">{plot.title}</h3>
                  <img src={plot.src} alt={plot.title} className="w-full rounded-lg border border-slate-100" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: MODALITY ANALYSIS */}
        {activeTab === "modality" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">All 7 Dedicated Modality Combinations</h2>
              <p className="mt-1 text-xs text-slate-500">
                Each configuration is trained and evaluated separately with 5×3 repeated stratified CV on the 320-patient training set and 1,000-sample bootstrap 95% CIs on the 80-patient test set (threshold = 0.50).
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Modality Config</th>
                    <th className="px-4 py-3 font-semibold">Features</th>
                    <th className="px-4 py-3 font-semibold">5×3 CV AUROC</th>
                    <th className="px-4 py-3 font-semibold">Test AUROC (95% CI)</th>
                    <th className="px-4 py-3 font-semibold">Test AUPRC</th>
                    <th className="px-4 py-3 font-semibold">F1</th>
                    <th className="px-4 py-3 font-semibold">Sens.</th>
                    <th className="px-4 py-3 font-semibold">Spec.</th>
                    <th className="px-4 py-3 font-semibold">Brier ↓</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {metrics.map((row) => {
                    const isTri = row.config === "EHR + Notes + CXR";
                    return (
                      <tr key={row.config} className={isTri ? "bg-blue-50/50 font-medium" : ""}>
                        <td className="px-4 py-3 font-semibold text-slate-900">{row.config}</td>
                        <td className="px-4 py-3 text-slate-600">{row.features}</td>
                        <td className="px-4 py-3">{row.cv_auroc_mean.toFixed(3)} ± {row.cv_auroc_std.toFixed(3)}</td>
                        <td className="px-4 py-3">
                          {row.test_auroc.toFixed(3)} <span className="text-slate-400">[{row.auroc_95ci[0]}, {row.auroc_95ci[1]}]</span>
                        </td>
                        <td className="px-4 py-3">{row.test_auprc.toFixed(3)}</td>
                        <td className="px-4 py-3">{row.f1.toFixed(3)}</td>
                        <td className="px-4 py-3">{row.sensitivity_recall.toFixed(3)}</td>
                        <td className="px-4 py-3">{row.specificity.toFixed(3)}</td>
                        <td className="px-4 py-3">{row.brier.toFixed(3)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: DATASET INSIGHTS */}
        {activeTab === "dataset" && dataset && (
          <div className="space-y-6">
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-xs text-amber-900">
              <h2 className="mb-1 text-sm font-semibold">Data Provenance & Synthetic Disclosure</h2>
              <p>{dataset.data_source_note}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                { label: "Total Admissions", value: dataset.total_admissions },
                { label: "Train / Test Split", value: `${dataset.train_count} / ${dataset.test_count}` },
                { label: "1-Year Mortality Rate", value: `${dataset.mortality_rate}%` },
                { label: "Age Range (Mean)", value: `${dataset.age_summary.min}–${dataset.age_summary.max} (${dataset.age_summary.mean})` },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-xs text-slate-500">{stat.label}</p>
                  <p className="mt-1 text-xl font-bold text-slate-900">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-3 text-sm font-semibold text-slate-800">Outcome & Gender Counts</h3>
                <ul className="space-y-2 text-xs text-slate-700">
                  <li className="flex justify-between"><span>Survived (0)</span><b>{dataset.survived_count}</b></li>
                  <li className="flex justify-between"><span>Died within 1 yr (1)</span><b>{dataset.died_count}</b></li>
                  {Object.entries(dataset.gender_counts).map(([g, c]) => (
                    <li key={g} className="flex justify-between"><span>Gender: {g}</span><b>{c}</b></li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-3 text-sm font-semibold text-slate-800">Missing Values in Raw EHR</h3>
                <ul className="space-y-2 text-xs text-slate-700">
                  {Object.entries(dataset.missing_values).map(([col, cnt]) => (
                    <li key={col} className="flex justify-between"><span>{col}</span><b>{cnt} missing</b></li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ABOUT THE MODEL */}
        {activeTab === "about" && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[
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
            ].map((card) => (
              <div key={card.title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-2 text-sm font-semibold text-slate-900">{card.title}</h3>
                <p className="text-xs leading-relaxed text-slate-600">{card.body}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}