export interface FactorContribution {
  feature: string;
  impact: number;
  direction: "increases_risk" | "decreases_risk";
}

export interface PredictionResult {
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

export interface HistoryEntry {
  id: string;
  timestamp: string;
  patientLabel: string;
  activeModalities: string[];
  recommendedModel: string;
  probability: number;
  riskTier: "Low" | "Moderate" | "High";
}

export interface MetricRow {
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

export interface DatasetInsights {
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

export type TabKey = "predict" | "evaluation" | "modality" | "dataset" | "about";