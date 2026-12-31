"use client";

import React, { useState } from "react";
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
} from "lucide-react";

interface PredictionResult {
  recommended_model: string;
  primary_probability: number;
  risk_tier: "Low" | "Moderate" | "High";
  explanation: string;
  active_modalities: string[];
  missing_modalities: string[];
  model_comparison: {
    ehr_only: number;
    notes_only: number | null;
    cxr_only: number | null;
    trimodal_fusion: number;
  };
}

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

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<"predict" | "analytics">("predict");

  const [ehr, setEhr] = useState(SAMPLE_PATIENTS.moderate);
  const [useNotes, setUseNotes] = useState(true);
  const [useCxr, setUseCxr] = useState(true);
  const [cxrFile, setCxrFile] = useState<File | null>(null);
  const [cxrPreview, setCxrPreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);

  const loadSample = (key: "low" | "moderate" | "high") => {
    setEhr(SAMPLE_PATIENTS[key]);
    setResult(null);
    setError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setCxrFile(file);
    if (file) {
      setCxrPreview(URL.createObjectURL(file));
    } else {
      setCxrPreview(null);
    }
  };

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("age", ehr.age);
      formData.append("gender", ehr.gender);
      formData.append("creatinine", ehr.creatinine);
      formData.append("nt_probnp", ehr.nt_probnp);
      formData.append("ejection_fraction", ehr.ejection_fraction);
      formData.append("sodium", ehr.sodium);
      formData.append("hemoglobin", ehr.hemoglobin);
      formData.append("heart_rate", ehr.heart_rate);
      formData.append("systolic_bp", ehr.systolic_bp);
      formData.append("diabetes", String(ehr.diabetes));
      formData.append("hypertension", String(ehr.hypertension));
      formData.append("ckd", String(ehr.ckd));
      formData.append("note_text", ehr.note_text);
      formData.append("use_notes", String(useNotes));
      formData.append("use_cxr", String(useCxr));
      if (useCxr && cxrFile) {
        formData.append("cxr_image", cxrFile);
      }

      const res = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`API error (${res.status}): Check FastAPI server logs.`);
      }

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
    if (val < 30) return "bg-emerald-500";
    if (val < 60) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold leading-tight text-slate-900">
                Heart Failure Mortality Risk Predictor
              </h1>
              <p className="text-xs text-slate-500">
                Trimodal Early Fusion (EHR + Clinical Notes + Chest X-ray) · Decision Support Prototype
              </p>
            </div>
          </div>

          <div className="flex gap-2 rounded-lg bg-slate-100 p-1">
            <button
              onClick={() => setActiveTab("predict")}
              className={`flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-medium transition ${
                activeTab === "predict"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Sparkles className="h-4 w-4" />
              Patient Predictor
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-medium transition ${
                activeTab === "analytics"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              Evaluation & SHAP
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-6">
        {activeTab === "predict" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* LEFT: Input Form */}
            <form onSubmit={handlePredict} className="space-y-5 lg:col-span-7">
              {/* Sample Patient Loader */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <span className="text-sm font-medium text-slate-700">
                  Quick Load Sample Patient:
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => loadSample("low")}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    Low Risk
                  </button>
                  <button
                    type="button"
                    onClick={() => loadSample("moderate")}
                    className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                  >
                    Moderate Risk
                  </button>
                  <button
                    type="button"
                    onClick={() => loadSample("high")}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    High Risk
                  </button>
                </div>
              </div>

              {/* Modality 1: EHR */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-blue-600" />
                    <h2 className="text-sm font-semibold text-slate-800">
                      1. Structured EHR Labs & Vitals
                    </h2>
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
                      <label className="mb-1 block text-xs font-medium text-slate-600">
                        {field.label}
                      </label>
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
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Gender
                    </label>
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
                        onChange={(e) =>
                          setEhr({ ...ehr, [c.key]: e.target.checked ? 1 : 0 })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      {c.label}
                    </label>
                  ))}
                </div>
              </section>

              {/* Modality 2: Clinical Notes */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-amber-600" />
                    <h2 className="text-sm font-semibold text-slate-800">
                      2. Unstructured Clinical Note (TF-IDF)
                    </h2>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
                    <input
                      type="checkbox"
                      checked={useNotes}
                      onChange={(e) => setUseNotes(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-amber-600"
                    />
                    Include Notes
                  </label>
                </div>
                <textarea
                  rows={3}
                  disabled={!useNotes}
                  value={ehr.note_text}
                  onChange={(e) => setEhr({ ...ehr, note_text: e.target.value })}
                  placeholder="Paste clinical discharge or progress note..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-400 focus:border-amber-500 focus:outline-none"
                />
              </section>

              {/* Modality 3: Chest X-ray */}
              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="h-4 w-4 text-emerald-600" />
                    <h2 className="text-sm font-semibold text-slate-800">
                      3. Chest X-ray Image (ResNet50)
                    </h2>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
                    <input
                      type="checkbox"
                      checked={useCxr}
                      onChange={(e) => setUseCxr(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                    />
                    Include CXR
                  </label>
                </div>

                <div className="flex items-center gap-4">
                  <label
                    className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-4 text-sm transition ${
                      useCxr
                        ? "border-slate-300 bg-slate-50 text-slate-600 hover:border-emerald-400 hover:bg-emerald-50/40"
                        : "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                    }`}
                  >
                    <Upload className="h-4 w-4" />
                    <span>{cxrFile ? cxrFile.name : "Upload PNG / JPG Chest X-ray"}</span>
                    <input
                      type="file"
                      accept="image/png, image/jpeg"
                      disabled={!useCxr}
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  {cxrPreview && useCxr && (
                    <img
                      src={cxrPreview}
                      alt="CXR preview"
                      className="h-16 w-16 rounded-lg border border-slate-200 object-cover"
                    />
                  )}
                </div>
              </section>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
              >
                <Layers className="h-4 w-4" />
                {loading ? "Running Multimodal Inference..." : "Predict 1-Year Mortality Risk"}
              </button>

              {error && (
                <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}
            </form>

            {/* RIGHT: Results & Model Comparison */}
            <div className="space-y-5 lg:col-span-5">
              {!result ? (
                <div className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                  <Layers className="mb-3 h-10 w-10 text-slate-300" />
                  <h3 className="text-base font-semibold text-slate-700">
                    Ready for Prediction
                  </h3>
                  <p className="mt-1 max-w-xs text-xs text-slate-500">
                    Select a sample patient or enter custom EHR values, optionally add notes or a Chest X-ray, and run the prediction to compare all 4 models.
                  </p>
                </div>
              ) : (
                <>
                  {/* Primary Risk Card */}
                  <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Recommended Prediction
                        </p>
                        <h3 className="mt-0.5 text-sm font-semibold text-slate-900">
                          {result.recommended_model}
                        </h3>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${riskBadgeClass(
                          result.risk_tier
                        )}`}
                      >
                        {result.risk_tier} Risk
                      </span>
                    </div>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-5xl font-bold tracking-tight text-slate-900">
                        {result.primary_probability.toFixed(1)}%
                      </span>
                      <span className="text-xs text-slate-500">
                        1-year mortality probability
                      </span>
                    </div>

                    {/* Active / Missing modality badges */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {result.active_modalities.map((m) => (
                        <span
                          key={m}
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700"
                        >
                          <CheckCircle2 className="h-3 w-3" /> {m} Active
                        </span>
                      ))}
                      {result.missing_modalities.map((m) => (
                        <span
                          key={m}
                          className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500"
                        >
                          <AlertTriangle className="h-3 w-3" /> {m} Missing
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Side-by-Side Model Comparison */}
                  <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="mb-4 text-sm font-semibold text-slate-900">
                      Unimodal vs. Trimodal Comparison
                    </h3>
                    <div className="space-y-4">
                      {[
                        {
                          label: "Trimodal Fusion (LR)",
                          val: result.model_comparison.trimodal_fusion,
                          highlight: result.recommended_model.includes("Trimodal"),
                        },
                        {
                          label: "EHR Only (LR)",
                          val: result.model_comparison.ehr_only,
                          highlight: result.recommended_model.includes("EHR Only"),
                        },
                        {
                          label: "Clinical Notes Only (LR)",
                          val: result.model_comparison.notes_only,
                          highlight: false,
                        },
                        {
                          label: "Chest X-ray Only (RF)",
                          val: result.model_comparison.cxr_only,
                          highlight: false,
                        },
                      ].map((item) => (
                        <div key={item.label}>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span
                              className={
                                item.highlight
                                  ? "font-semibold text-blue-700"
                                  : "font-medium text-slate-700"
                              }
                            >
                              {item.label} {item.highlight && "★"}
                            </span>
                            <span className="font-semibold text-slate-900">
                              {item.val !== null ? `${item.val.toFixed(1)}%` : "Not Provided"}
                            </span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                            {item.val !== null && (
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${barColor(
                                  item.val
                                )}`}
                                style={{ width: `${Math.min(item.val, 100)}%` }}
                              />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Dynamic Explanation Card */}
                  <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-5">
                    <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-blue-800">
                      Why This Model Was Recommended
                    </h3>
                    <p className="text-sm leading-relaxed text-blue-950">
                      {result.explanation}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          /* TAB 2: Evaluation & SHAP Plots */
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">
                Held-Out Test Set Evaluation & Explainability
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Generated on the 80-patient stratified test split from Google Colab notebooks (03 & 04).
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {[
                { title: "ROC Curve Comparison", src: "/plots/roc_comparison.png" },
                { title: "Precision-Recall Curves", src: "/plots/pr_comparison.png" },
                { title: "Calibration Curve (Reliability Diagram)", src: "/plots/calibration_curve.png" },
                { title: "Confusion Matrix (Trimodal Fusion)", src: "/plots/confusion_matrix.png" },
                { title: "SHAP Feature Importance (EHR)", src: "/plots/shap_ehr_summary.png" },
              ].map((plot) => (
                <div
                  key={plot.src}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <h3 className="mb-3 text-sm font-semibold text-slate-800">
                    {plot.title}
                  </h3>
                  <img
                    src={plot.src}
                    alt={plot.title}
                    className="w-full rounded-lg border border-slate-100"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}