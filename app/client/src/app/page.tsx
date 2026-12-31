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
  TrendingUp,
  ArrowRight,
} from "lucide-react";

import type {
  DatasetInsights,
  HistoryEntry,
  MetricRow,
  PredictionResult,
  TabKey,
} from "@/lib/types";
import {
  API_BASE,
  SAMPLE_PATIENTS,
  barColor,
  riskBadgeClass,
} from "@/lib/constants";
import { Sidebar, type NavItem } from "@/components/Sidebar";
import { RiskGauge } from "@/components/RiskGauge";
import { HistoryTable } from "@/components/HistoryTable";
import { EvaluationTab } from "@/components/tabs/EvaluationTab";
import { ModalityTab } from "@/components/tabs/ModalityTab";
import { DatasetTab } from "@/components/tabs/DatasetTab";
import { AboutTab } from "@/components/tabs/AboutTab";

const NAV_ITEMS: NavItem[] = [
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

  const [metrics, setMetrics] = useState<MetricRow[]>([]);
  const [dataset, setDataset] = useState<DatasetInsights | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("cardiofuse_history");
      if (saved) setHistory(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }

    fetch(`${API_BASE}/analytics/metrics`)
      .then((r) => r.json())
      .then((d) => setMetrics(d.models || []))
      .catch(() => {});

    fetch(`${API_BASE}/analytics/dataset`)
      .then((r) => r.json())
      .then((d) => setDataset(d))
      .catch(() => {});
  }, []);

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("cardiofuse_history");
  };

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

  const maxImpact = result
    ? Math.max(...result.top_ehr_factors.map((f) => Math.abs(f.impact)), 0.1)
    : 1;

  const activeTabMeta = NAV_ITEMS.find((n) => n.key === activeTab)!;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        navItems={NAV_ITEMS}
        activeTab={activeTab}
        onSelect={setActiveTab}
      />

      <div className="flex min-w-0 flex-1 flex-col">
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
              {(["low", "moderate", "high"] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => loadSample(tier)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize transition ${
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
          )}
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-5">
          {activeTab === "predict" && (
            <>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* LEFT: Compact All-in-One Form */}
                <form
                  onSubmit={handlePredict}
                  className="space-y-4 lg:col-span-7 print:hidden"
                >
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
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${riskBadgeClass(
                            result.risk_tier
                          )}`}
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
                              (Math.abs(f.impact) / maxImpact) * 100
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
                                    className={`h-full rounded-full ${
                                      inc ? "bg-rose-500" : "bg-emerald-500"
                                    }`}
                                    style={{ width: `${widthPct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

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
                                      className={`h-full rounded-full ${barColor(
                                        item.val
                                      )}`}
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

              <HistoryTable history={history} onClear={clearHistory} />
            </>
          )}

          {activeTab === "evaluation" && <EvaluationTab />}
          {activeTab === "modality" && <ModalityTab metrics={metrics} />}
          {activeTab === "dataset" && <DatasetTab dataset={dataset} />}
          {activeTab === "about" && <AboutTab />}
        </main>
      </div>
    </div>
  );
}