import io
import json
import os
import re
from datetime import datetime, timezone
from typing import Optional

import joblib
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from torchvision import models, transforms

app = FastAPI(title="HF Multimodal Mortality Prediction API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_DIR = os.path.join(os.path.dirname(__file__), "models")

# Load preprocessors
ehr_preprocessor = joblib.load(os.path.join(MODEL_DIR, "ehr_preprocessor.joblib"))
tfidf_vectorizer = joblib.load(os.path.join(MODEL_DIR, "tfidf_vectorizer.joblib"))

# Load all 7 dedicated modality-combination model pairs (no zero-filling!)
COMBO_KEYS = {
    ("EHR",): ("combo_ehr", "EHR Only"),
    ("Notes",): ("combo_notes", "Notes Only"),
    ("CXR",): ("combo_cxr", "CXR Only"),
    ("EHR", "Notes"): ("combo_ehr_notes", "EHR + Notes"),
    ("EHR", "CXR"): ("combo_ehr_cxr", "EHR + CXR"),
    ("Notes", "CXR"): ("combo_notes_cxr", "Notes + CXR"),
    ("EHR", "Notes", "CXR"): ("combo_trimodal", "EHR + Notes + CXR"),
}

combo_models = {}
for key, (prefix, label) in COMBO_KEYS.items():
    combo_models[key] = {
        "label": label,
        "scaler": joblib.load(os.path.join(MODEL_DIR, f"{prefix}_scaler.joblib")),
        "model": joblib.load(os.path.join(MODEL_DIR, f"{prefix}_model.joblib")),
    }

# Load precomputed evaluation & dataset insights JSONs
with open(os.path.join(MODEL_DIR, "metrics_summary.json"), "r") as f:
    METRICS_SUMMARY = json.load(f)
METRICS_MAP = {row["config"]: row for row in METRICS_SUMMARY}

with open(os.path.join(MODEL_DIR, "dataset_insights.json"), "r") as f:
    DATASET_INSIGHTS = json.load(f)

EHR_FEATURE_NAMES = [
    "Age", "Creatinine", "NT-proBNP", "Ejection Fraction",
    "Sodium", "Hemoglobin", "Heart Rate", "Systolic BP",
    "Gender (F)", "Gender (M)", "Diabetes", "Hypertension", "CKD",
]

# Pretrained ResNet50 feature extractor (frozen -> 2048-dim vector)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
resnet = models.resnet50(weights=models.ResNet50_Weights.DEFAULT)
cxr_extractor = nn.Sequential(*list(resnet.children())[:-1]).to(device)
cxr_extractor.eval()

img_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])


def clean_text(text: str) -> str:
    text = str(text).lower()
    text = re.sub(r"[^a-z0-9\s./-]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def get_risk_tier(prob: float) -> str:
    if prob < 0.20:
        return "Low"
    if prob < 0.40:
        return "Moderate"
    return "High"


@app.get("/")
def root():
    return {"message": "HF Multimodal Mortality Prediction API v2.0", "docs": "/docs"}


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "version": "2.0.0",
        "device": str(device),
        "dedicated_models_loaded": len(combo_models),
    }


@app.get("/analytics/metrics")
def get_metrics():
    return {"models": METRICS_SUMMARY, "threshold": 0.5, "n_test": 80}


@app.get("/analytics/dataset")
def get_dataset_insights():
    return DATASET_INSIGHTS


@app.post("/predict")
async def predict(
    age: float = Form(...),
    gender: str = Form(...),
    creatinine: float = Form(...),
    nt_probnp: float = Form(...),
    ejection_fraction: float = Form(...),
    sodium: float = Form(...),
    hemoglobin: float = Form(...),
    heart_rate: float = Form(...),
    systolic_bp: float = Form(...),
    diabetes: int = Form(...),
    hypertension: int = Form(...),
    ckd: int = Form(...),
    note_text: str = Form(""),
    use_notes: bool = Form(True),
    use_cxr: bool = Form(True),
    cxr_image: Optional[UploadFile] = File(None),
):
    # 1. EHR Vector (13 dims)
    ehr_df = pd.DataFrame([{
        "age": age, "gender": gender, "creatinine": creatinine,
        "nt_probnp": nt_probnp, "ejection_fraction": ejection_fraction,
        "sodium": sodium, "hemoglobin": hemoglobin, "heart_rate": heart_rate,
        "systolic_bp": systolic_bp, "diabetes": diabetes,
        "hypertension": hypertension, "ckd": ckd,
    }])
    ehr_vec = ehr_preprocessor.transform(ehr_df)
    active = ["EHR"]
    missing = []
    parts = [ehr_vec]

    # 2. Optional Clinical Notes Vector (300 dims)
    note_vec = None
    if use_notes and note_text.strip():
        note_vec = tfidf_vectorizer.transform([clean_text(note_text)]).toarray()
        active.append("Notes")
        parts.append(note_vec)
    else:
        missing.append("Notes")

    # 3. Optional Chest X-ray Vector (2048 dims)
    cxr_vec = None
    if use_cxr and cxr_image is not None:
        raw_bytes = await cxr_image.read()
        img = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
        tensor = img_transform(img).unsqueeze(0).to(device)
        with torch.no_grad():
            cxr_vec = cxr_extractor(tensor).squeeze().cpu().numpy().reshape(1, -1)
        active.append("CXR")
        parts.append(cxr_vec)
    else:
        missing.append("CXR")

    # 4. Run the EXACT dedicated model for the active modality combination
    combo_key = tuple(active)
    selected_entry = combo_models[combo_key]
    X_sel = np.hstack(parts)
    X_sel_sc = selected_entry["scaler"].transform(X_sel)
    primary_prob = float(selected_entry["model"].predict_proba(X_sel_sc)[0, 1])
    sel_metrics = METRICS_MAP.get(selected_entry["label"], {})

    # 5. Comparison scores across ONLY valid/available configurations (no fake zero-fill!)
    def score_combo(key, arrays):
        entry = combo_models[key]
        X = np.hstack(arrays)
        return round(float(entry["model"].predict_proba(entry["scaler"].transform(X))[0, 1]) * 100, 1)

    comparison = {
        "ehr_only": score_combo(("EHR",), [ehr_vec]),
        "notes_only": score_combo(("Notes",), [note_vec]) if note_vec is not None else None,
        "cxr_only": score_combo(("CXR",), [cxr_vec]) if cxr_vec is not None else None,
        "ehr_notes": score_combo(("EHR", "Notes"), [ehr_vec, note_vec]) if note_vec is not None else None,
        "ehr_cxr": score_combo(("EHR", "CXR"), [ehr_vec, cxr_vec]) if cxr_vec is not None else None,
        "trimodal_fusion": score_combo(("EHR", "Notes", "CXR"), [ehr_vec, note_vec, cxr_vec]) if (note_vec is not None and cxr_vec is not None) else None,
    }

    # 6. Per-patient EHR Feature Contributions (standardized coef * scaled value)
    ehr_entry = combo_models[("EHR",)]
    ehr_sc = ehr_entry["scaler"].transform(ehr_vec)[0]
    ehr_coefs = ehr_entry["model"].coef_[0]
    contributions = []
    for name, val, coef in zip(EHR_FEATURE_NAMES, ehr_sc, ehr_coefs):
        impact = float(val * coef)
        contributions.append({
            "feature": name,
            "impact": round(impact, 3),
            "direction": "increases_risk" if impact > 0 else "decreases_risk",
        })
    contributions.sort(key=lambda x: abs(x["impact"]), reverse=True)
    top_ehr_factors = contributions[:6]

    # 7. Explanation grounded in actual model choice & metrics
    if len(active) == 3:
        explanation = (
            f"All three modalities are available, so the dedicated Trimodal Fusion model "
            f"is selected (5x3 CV AUROC: {sel_metrics.get('cv_auroc_mean', '—')}, "
            f"Test AUROC: {sel_metrics.get('test_auroc', '—')}, Brier: {sel_metrics.get('brier', '—')}). "
            f"No zero-filling is used."
        )
    else:
        explanation = (
            f"{' and '.join(missing)} {'is' if len(missing) == 1 else 'are'} unavailable, "
            f"so the dedicated '{selected_entry['label']}' model is used directly instead of "
            f"zero-filling the missing modality (5x3 CV AUROC: {sel_metrics.get('cv_auroc_mean', '—')}, "
            f"Test AUROC: {sel_metrics.get('test_auroc', '—')}, Brier: {sel_metrics.get('brier', '—')})."
        )

    return {
        "model_version": "v2.0-dedicated-combos",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "recommended_model": selected_entry["label"],
        "primary_probability": round(primary_prob * 100, 1),
        "risk_tier": get_risk_tier(primary_prob),
        "risk_thresholds": {"low": "< 20%", "moderate": "20% – 39.9%", "high": "≥ 40%"},
        "explanation": explanation,
        "active_modalities": active,
        "missing_modalities": missing,
        "model_comparison": comparison,
        "top_ehr_factors": top_ehr_factors,
        "disclaimer": (
            "Research prototype only — trained on synthetic EHR/notes and unlinked NIH CXR "
            "proxy images. Not validated for real clinical decision-making."
        ),
    }