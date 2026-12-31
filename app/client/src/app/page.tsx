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
  ArrowRight,
  ChevronRight,
  History,
  Trash2,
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

interface HistoryEntry {
  id: string;
  timestamp: string;
  patientLabel: string;
  activeModalities: string[];
  recommendedModel: string;
  probability: number;
  riskTier: "Low" | "Moderate" | "High";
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

function RiskGauge({
  value,
  tier,
}: {
  value: number | null;
  tier: string | null;
}) {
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

  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("cardiofuse_history");
      if (saved) setHistory(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("cardiofuse_history");
  };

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

      const res = await fetch(`${API_BASE}/predict`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok)
        throw new Error(`API error (${res.status}): Check FastAPI logs.`);
      const data: PredictionResult = await res.json();
      setResult(data);
      const newEntry: HistoryEntry = {
        id: crypto.randomUUID(),
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        patientLabel: `${ehr.age}${ehr.gender} · EF ${ehr.ejection_fraction}%`,
        activeModalities: data.active_modalities,
        recommendedModel: data.recommended_model,
        probability: data.primary_probability,
        riskTier: data.risk_tier,
      };
      setHistory((prev) => {
        const updated = [newEntry, ...prev].slice(0, 10);
        localStorage.setItem("cardiofuse_history", JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach backend.");
    } finally {
      setLoading(false);
    }
  };

  const riskBadgeClass = (tier: string) => {
    if (tier === "Low")
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (tier === "Moderate")
      return "bg-amber-50 text-amber-700 border-amber-200";
    return "bg-rose-50 text-rose-700 border-rose-200";
  };

  const barColor = (val: number) => {
    if (val < 20) return "bg-emerald-500";
    if (val < 40) return "bg-amber-500";
    return "bg-rose-500";
  };

  const maxImpact = result
    ? Math.max(...result.top_ehr_factors.map((f) => Math.abs(f.impact)), 0.1)
    : 1;

  const navItems: {
    key: TabKey;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: "predict",
      label: "Patient Predictor",
      desc: "Inputs & risk gauge",
      icon: <Sparkles className="h-4 w-4" />,
    },
    {
      key: "evaluation",
      label: "Evaluation & SHAP",
      desc: "Plots & explanations",
      icon: <BarChart3 className="h-4 w-4" />,
    },
    {
      key: "modality",
      label: "Modality Analysis",
      desc: "All 7 model combos",
      icon: <TrendingUp className="h-4 w-4" />,
    },
    {
      key: "dataset",
      label: "Dataset Insights",
      desc: "Source & balance",
      icon: <Database className="h-4 w-4" />,
    },
    {
      key: "about",
      label: "About the Model",
      desc: "Card & limitations",
      icon: <BookOpen className="h-4 w-4" />,
    },
  ];

  const activeTabMeta = navItems.find((n) => n.key === activeTab)!;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* FIXED LEFT SIDEBAR */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex print:hidden">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-tight text-slate-900">
              CardioFuse AI
            </h1>
            <p className="text-[11px] text-slate-400">HF Mortality Predictor</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={
                      active
                        ? "text-blue-600"
                        : "text-slate-400 group-hover:text-slate-600"
                    }
                  >
                    {item.icon}
                  </span>
                  <div>
                    <p className="text-xs font-semibold leading-tight">
                      {item.label}
                    </p>
                    <p className="text-[10px] text-slate-400">{item.desc}</p>
                  </div>
                </div>
                {active && (
                  <ChevronRight className="h-3.5 w-3.5 text-blue-500" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="m-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] leading-snug text-amber-900">
          <div className="mb-1 flex items-center gap-1.5 font-semibold">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            Research Prototype
          </div>
          Synthetic EHR/notes + unlinked NIH CXR proxy images. Not for clinical
          decisions.
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean Top Header */}
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-6 py-3.5 backdrop-blur print:hidden">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {activeTabMeta.label}
            </h2>
            <p className="text-xs text-slate-500">
              Multimodal Early Fusion (EHR + Notes + Chest X-ray) · v2.0
            </p>
          </div>
          {activeTab === "predict" && (
            <div className="flex items-center gap-2">
              <span className="hidden text-xs font-medium text-slate-400 sm:inline">
                Load Sample:
              </span>
              <button
                type="button"
                onClick={() => loadSample("low")}
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
              >
                Low Risk
              </button>
              <button
                type="button"
                onClick={() => loadSample("moderate")}
                className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
              >
                Moderate Risk
              </button>
              <button
                type="button"
                onClick={() => loadSample("high")}
                className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                High Risk
              </button>
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-5">
          {/* TAB 1: COMPACT PATIENT PREDICTOR */}
          {activeTab === "predict" && (
            <>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* LEFT: Compact All-in-One Form */}
                <form
                  onSubmit={handlePredict}
                  className="space-y-4 lg:col-span-7 print:hidden"
                >
                  {/* 1. EHR Labs & Vitals */}
                  <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4 text-blue-600" />
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                          1. Structured EHR Labs &amp; Vitals
                        </h3>
                      </div>
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                        Required
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      {[
                        { key: "age", label: "Age (yrs)" },
                        { key: "creatinine", label: "Creatinine (mg/dL)" },
                        { key: "nt_probnp", label: "NT-proBNP (pg/mL)" },
                        { key: "ejection_fraction", label: "Ejection Frac (%)" },
                        { key: "sodium", label: "Sodium (mEq/L)" },
                        { key: "hemoglobin", label: "Hemoglobin (g/dL)" },
                        { key: "heart_rate", label: "Heart Rate (bpm)" },
                        { key: "systolic_bp", label: "Systolic BP (mmHg)" },
                      ].map((field) => (
                        <div key={field.key}>
                          <label className="mb-0.5 block text-[11px] font-medium text-slate-500">
                            {field.label}
                          </label>
                          <input
                            type="number"
                            step="any"
                            required
                            value={ehr[field.key as keyof typeof ehr]}
                            onChange={(e) =>
                              setEhr({ ...ehr, [field.key]: e.target.value })
                            }
                            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                          />
                        </div>
                      ))}
                      <div>
                        <label className="mb-0.5 block text-[11px] font-medium text-slate-500">
                          Gender
                        </label>
                        <select
                          value={ehr.gender}
                          onChange={(e) =>
                            setEhr({ ...ehr, gender: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                        >
                          <option value="M">Male (M)</option>
                          <option value="F">Female (F)</option>
                        </select>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-2.5">
                      {[
                        { key: "diabetes", label: "Diabetes" },
                        { key: "hypertension", label: "Hypertension" },
                        { key: "ckd", label: "Chronic Kidney Disease (CKD)" },
                      ].map((c) => (
                        <label
                          key={c.key}
                          className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-600"
                        >
                          <input
                            type="checkbox"
                            checked={ehr[c.key as keyof typeof ehr] === 1}
                            onChange={(e) =>
                              setEhr({
                                ...ehr,
                                [c.key]: e.target.checked ? 1 : 0,
                              })
                            }
                            className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                          {c.label}
                        </label>
                      ))}
                    </div>
                  </section>

                  {/* 2 & 3 Side by Side: Clinical Note + Chest X-ray */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <FileText className="h-4 w-4 text-amber-500" />
                          <h3 className="text-xs font-semibold text-slate-700">
                            2. Clinical Note
                          </h3>
                        </div>
                        <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-slate-500">
                          <input
                            type="checkbox"
                            checked={useNotes}
                            onChange={(e) => setUseNotes(e.target.checked)}
                            className="h-3.5 w-3.5 rounded text-amber-500"
                          />
                          Active
                        </label>
                      </div>
                      <textarea
                        rows={4}
                        disabled={!useNotes}
                        value={ehr.note_text}
                        onChange={(e) =>
                          setEhr({ ...ehr, note_text: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-2 text-xs leading-relaxed disabled:bg-slate-100 disabled:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none"
                      />
                    </section>

                    <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <ImageIcon className="h-4 w-4 text-emerald-500" />
                          <h3 className="text-xs font-semibold text-slate-700">
                            3. Chest X-ray (ResNet50)
                          </h3>
                        </div>
                        <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-slate-500">
                          <input
                            type="checkbox"
                            checked={useCxr}
                            onChange={(e) => setUseCxr(e.target.checked)}
                            className="h-3.5 w-3.5 rounded text-emerald-500"
                          />
                          Active
                        </label>
                      </div>
                      <div className="flex flex-1 items-center gap-3">
                        <label
                          className={`flex h-full min-h-[82px] flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed px-3 py-3 text-center text-[11px] transition ${
                            useCxr
                              ? "border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-400 hover:bg-emerald-50/30"
                              : "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                          }`}
                        >
                          <Upload className="h-4 w-4" />
                          <span className="max-w-[140px] truncate font-medium">
                            {cxrFile ? cxrFile.name : "Upload PNG / JPG"}
                          </span>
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
                            className="h-20 w-20 rounded-xl border border-slate-200 object-cover"
                          />
                        )}
                      </div>
                    </section>
                  </div>

                  {/* Live Modality Routing Strip + Submit */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium">
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-blue-700">
                        EHR ●
                      </span>
                      <span
                        className={
                          useNotes
                            ? "rounded-md bg-amber-50 px-2 py-0.5 text-amber-700"
                            : "rounded-md bg-slate-100 px-2 py-0.5 text-slate-400"
                        }
                      >
                        Notes {useNotes ? "●" : "○"}
                      </span>
                      <span
                        className={
                          useCxr && cxrFile
                            ? "rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700"
                            : "rounded-md bg-slate-100 px-2 py-0.5 text-slate-400"
                        }
                      >
                        CXR {useCxr && cxrFile ? "●" : "○"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-300" />
                      <span className="font-semibold text-slate-700">
                        Dedicated Model
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      {loading ? "Analyzing..." : "Predict Mortality Risk"}
                    </button>
                  </div>

                  {error && (
                    <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      {error}
                    </div>
                  )}
                </form>

                {/* RIGHT: Radial Risk Gauge + Breakdown */}
                <div className="space-y-4 lg:col-span-5 print:col-span-12">
                  {/* Primary Risk Gauge Card */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="mb-2 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Selected Model
                        </p>
                        <h3 className="text-sm font-semibold text-slate-900">
                          {result
                            ? result.recommended_model
                            : "Awaiting Prediction"}
                        </h3>
                      </div>
                      {result && (
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${riskBadgeClass(result.risk_tier)}`}
                        >
                          {result.risk_tier} Risk
                        </span>
                      )}
                    </div>

                    <RiskGauge
                      value={result ? result.primary_probability : null}
                      tier={result ? result.risk_tier : null}
                    />

                    {result && (
                      <div className="mt-3 flex flex-wrap justify-center gap-1.5 border-t border-slate-100 pt-3">
                        {result.active_modalities.map((m) => (
                          <span
                            key={m}
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                          >
                            <CheckCircle2 className="h-3 w-3" /> {m}
                          </span>
                        ))}
                        {result.missing_modalities.map((m) => (
                          <span
                            key={m}
                            className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500"
                          >
                            <AlertTriangle className="h-3 w-3" /> {m} Missing
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {result && (
                    <>
                      {/* Why This Patient Is at Risk? */}
                      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <h3 className="mb-0.5 text-xs font-semibold uppercase tracking-wide text-slate-700">
                          Why This Patient Is at Risk?
                        </h3>
                        <p className="mb-3 text-[11px] text-slate-400">
                          Top EHR feature contributions (red raises risk, green
                          lowers risk)
                        </p>
                        <div className="space-y-2">
                          {result.top_ehr_factors.map((f) => {
                            const widthPct = Math.round(
                              (Math.abs(f.impact) / maxImpact) * 100,
                            );
                            const inc = f.direction === "increases_risk";
                            return (
                              <div key={f.feature} className="text-[11px]">
                                <div className="mb-0.5 flex justify-between">
                                  <span className="font-medium text-slate-700">
                                    {f.feature}
                                  </span>
                                  <span
                                    className={
                                      inc
                                        ? "font-semibold text-rose-600"
                                        : "font-semibold text-emerald-600"
                                    }
                                  >
                                    {f.impact > 0
                                      ? `+${f.impact.toFixed(2)}`
                                      : f.impact.toFixed(2)}
                                  </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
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
                      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-700">
                          Model Comparison
                        </h3>
                        <div className="space-y-2">
                          {[
                            {
                              label: "EHR + Notes + CXR",
                              val: result.model_comparison.trimodal_fusion,
                            },
                            {
                              label: "EHR + Notes",
                              val: result.model_comparison.ehr_notes,
                            },
                            {
                              label: "EHR + CXR",
                              val: result.model_comparison.ehr_cxr,
                            },
                            {
                              label: "EHR Only",
                              val: result.model_comparison.ehr_only,
                            },
                            {
                              label: "Notes Only",
                              val: result.model_comparison.notes_only,
                            },
                            {
                              label: "CXR Only",
                              val: result.model_comparison.cxr_only,
                            },
                          ].map((item) => {
                            const isSelected =
                              result.recommended_model === item.label;
                            return (
                              <div key={item.label}>
                                <div className="mb-0.5 flex items-center justify-between text-[11px]">
                                  <span
                                    className={
                                      isSelected
                                        ? "font-semibold text-blue-700"
                                        : "text-slate-600"
                                    }
                                  >
                                    {item.label} {isSelected && "★"}
                                  </span>
                                  <span
                                    className={
                                      item.val !== null
                                        ? "font-semibold text-slate-900"
                                        : "italic text-slate-400"
                                    }
                                  >
                                    {item.val !== null
                                      ? `${item.val.toFixed(1)}%`
                                      : "Unavailable"}
                                  </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                  {item.val !== null && (
                                    <div
                                      className={`h-full rounded-full ${barColor(item.val)}`}
                                      style={{
                                        width: `${Math.min(item.val, 100)}%`,
                                      }}
                                    />
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-3.5 text-xs text-blue-950">
                        <p className="leading-relaxed">{result.explanation}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 print:hidden"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Export Patient Summary (Print / PDF)
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* PREDICTION HISTORY TABLE — FULL WIDTH BELOW GRID */}
              {history.length > 0 && (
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
                      onClick={clearHistory}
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
              )}
            </>
          )}

          {/* TAB 2: EVALUATION & SHAP */}
          {activeTab === "evaluation" && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {[
                {
                  title: "ROC Curve Comparison",
                  src: "/plots/roc_comparison.png",
                },
                {
                  title: "Precision-Recall Curves",
                  src: "/plots/pr_comparison.png",
                },
                {
                  title: "Calibration Curve (Reliability Diagram)",
                  src: "/plots/calibration_curve.png",
                },
                {
                  title: "Decision Curve Analysis (Net Benefit)",
                  src: "/plots/decision_curve.png",
                },
                {
                  title: "Confusion Matrix (Trimodal Fusion)",
                  src: "/plots/confusion_matrix.png",
                },
                {
                  title: "SHAP Feature Importance (EHR)",
                  src: "/plots/shap_ehr_summary.png",
                },
              ].map((plot) => (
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
          )}

          {/* TAB 3: MODALITY ANALYSIS */}
          {activeTab === "modality" && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Modality Config</th>
                    <th className="px-4 py-3 font-semibold">Features</th>
                    <th className="px-4 py-3 font-semibold">5×3 CV AUROC</th>
                    <th className="px-4 py-3 font-semibold">
                      Test AUROC (95% CI)
                    </th>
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
                      <td className="px-4 py-3 text-slate-600">
                        {row.features}
                      </td>
                      <td className="px-4 py-3">
                        {row.cv_auroc_mean.toFixed(3)} ±{" "}
                        {row.cv_auroc_std.toFixed(3)}
                      </td>
                      <td className="px-4 py-3">
                        {row.test_auroc.toFixed(3)}{" "}
                        <span className="text-slate-400">
                          [{row.auroc_95ci[0]}, {row.auroc_95ci[1]}]
                        </span>
                      </td>
                      <td className="px-4 py-3">{row.test_auprc.toFixed(3)}</td>
                      <td className="px-4 py-3">{row.f1.toFixed(3)}</td>
                      <td className="px-4 py-3">
                        {row.sensitivity_recall.toFixed(3)}
                      </td>
                      <td className="px-4 py-3">
                        {row.specificity.toFixed(3)}
                      </td>
                      <td className="px-4 py-3">{row.brier.toFixed(3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 4: DATASET INSIGHTS */}
          {activeTab === "dataset" && dataset && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                <h3 className="mb-1 text-sm font-semibold">
                  Data Provenance &amp; Synthetic Disclosure
                </h3>
                <p>{dataset.data_source_note}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {[
                  {
                    label: "Total Admissions",
                    value: dataset.total_admissions,
                  },
                  {
                    label: "Train / Test Split",
                    value: `${dataset.train_count} / ${dataset.test_count}`,
                  },
                  {
                    label: "1-Year Mortality Rate",
                    value: `${dataset.mortality_rate}%`,
                  },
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
                    <p className="mt-1 text-xl font-bold text-slate-900">
                      {stat.value}
                    </p>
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
                    {Object.entries(dataset.missing_values).map(
                      ([col, cnt]) => (
                        <li key={col} className="flex justify-between">
                          <span>{col}</span>
                          <b>{cnt} missing</b>
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ABOUT THE MODEL */}
          {activeTab === "about" && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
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
                <div
                  key={card.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h3 className="mb-2 text-sm font-semibold text-slate-900">
                    {card.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {card.body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
