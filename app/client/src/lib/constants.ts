export const API_BASE = "http://127.0.0.1:8000";

export const SAMPLE_PATIENTS = {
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

export const riskBadgeClass = (tier: string) => {
  if (tier === "Low") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (tier === "Moderate") return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-rose-50 text-rose-700 border-rose-200";
};

export const barColor = (val: number) => {
  if (val < 20) return "bg-emerald-500";
  if (val < 40) return "bg-amber-500";
  return "bg-rose-500";
};