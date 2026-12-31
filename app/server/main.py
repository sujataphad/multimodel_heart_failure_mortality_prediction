import io
import os
import re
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

app = FastAPI(title="HF Multimodal Mortality Prediction API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_DIR = os.path.join(os.path.dirname(__file__), "models")

# Load preprocessors & all 4 models (3 unimodal + 1 trimodal fusion)
ehr_preprocessor = joblib.load(os.path.join(MODEL_DIR, "ehr_preprocessor.joblib"))
tfidf_vectorizer = joblib.load(os.path.join(MODEL_DIR, "tfidf_vectorizer.joblib"))
fusion_scaler = joblib.load(os.path.join(MODEL_DIR, "fusion_scaler.joblib"))

ehr_model = joblib.load(os.path.join(MODEL_DIR, "ehr_logisticregression.joblib"))
notes_model = joblib.load(os.path.join(MODEL_DIR, "notes_logisticregression.joblib"))
cxr_model = joblib.load(os.path.join(MODEL_DIR, "cxr_randomforest.joblib"))
fusion_model = joblib.load(os.path.join(MODEL_DIR, "fusion_logisticregression.joblib"))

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
    if prob < 0.30:
        return "Low"
    if prob < 0.60:
        return "Moderate"
    return "High"


@app.get("/")
def root():
    return {"message": "HF Multimodal Mortality Prediction API is running", "docs": "/docs"}

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "device": str(device),
        "models_loaded": ["EHR (LR)", "Notes (LR)", "CXR (RF)", "Trimodal Fusion (LR)"],
    }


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
    # 1. EHR Vector (13 dims) & Unimodal EHR Prediction
    ehr_df = pd.DataFrame([{
        "age": age, "gender": gender, "creatinine": creatinine,
        "nt_probnp": nt_probnp, "ejection_fraction": ejection_fraction,
        "sodium": sodium, "hemoglobin": hemoglobin, "heart_rate": heart_rate,
        "systolic_bp": systolic_bp, "diabetes": diabetes,
        "hypertension": hypertension, "ckd": ckd,
    }])
    ehr_vec = ehr_preprocessor.transform(ehr_df)
    ehr_prob = float(ehr_model.predict_proba(ehr_vec)[0, 1])

    active_modalities = ["EHR"]
    missing_modalities = []

    # 2. Notes Vector (300 dims) & Unimodal Notes Prediction
    if use_notes and note_text.strip():
        note_vec = tfidf_vectorizer.transform([clean_text(note_text)]).toarray()
        notes_prob = float(notes_model.predict_proba(note_vec)[0, 1])
        active_modalities.append("Notes")
    else:
        note_vec = np.zeros((1, 300), dtype=np.float32)
        notes_prob = None
        missing_modalities.append("Notes")

    # 3. CXR Vector (2048 dims) & Unimodal CXR Prediction
    if use_cxr and cxr_image is not None:
        raw_bytes = await cxr_image.read()
        img = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
        tensor = img_transform(img).unsqueeze(0).to(device)
        with torch.no_grad():
            cxr_vec = cxr_extractor(tensor).squeeze().cpu().numpy().reshape(1, -1)
        cxr_prob = float(cxr_model.predict_proba(cxr_vec)[0, 1])
        active_modalities.append("CXR")
    else:
        cxr_vec = np.zeros((1, 2048), dtype=np.float32)
        cxr_prob = None
        missing_modalities.append("CXR")

    # 4. Trimodal Fusion Prediction
    fused_vec = np.hstack([ehr_vec, note_vec, cxr_vec])
    fused_scaled = fusion_scaler.transform(fused_vec)
    fusion_prob = float(fusion_model.predict_proba(fused_scaled)[0, 1])

    # 5. Dynamic Recommendation & Plain-English Explanation
    if len(active_modalities) == 3:
        recommended_model = "Trimodal Fusion (Logistic Regression)"
        primary_prob = fusion_prob
        explanation = (
            "All three modalities (EHR, Clinical Notes, and Chest X-ray) are available. "
            "The Trimodal Fusion model is recommended because in test evaluation it achieved "
            "the best overall calibration (Brier: 0.128) and F1-score (0.647) compared to any "
            "single modality alone."
        )
    else:
        recommended_model = "EHR Only (Logistic Regression)"
        primary_prob = ehr_prob
        missing_str = " and ".join(missing_modalities)
        explanation = (
            f"Because {missing_str} {'is' if len(missing_modalities) == 1 else 'are'} missing, "
            "zero-filling the absent modality shifts the Trimodal Fusion model's probability "
            "calibration. For this patient case, the unimodal EHR model is recommended as the "
            "most reliable fallback (test AUROC: 0.823, Brier: 0.176), while the fused score "
            "is still shown alongside it for comparison."
        )

    return {
        "recommended_model": recommended_model,
        "primary_probability": round(primary_prob * 100, 1),
        "risk_tier": get_risk_tier(primary_prob),
        "explanation": explanation,
        "active_modalities": active_modalities,
        "missing_modalities": missing_modalities,
        "model_comparison": {
            "ehr_only": round(ehr_prob * 100, 1),
            "notes_only": round(notes_prob * 100, 1) if notes_prob is not None else None,
            "cxr_only": round(cxr_prob * 100, 1) if cxr_prob is not None else None,
            "trimodal_fusion": round(fusion_prob * 100, 1),
        },
    }