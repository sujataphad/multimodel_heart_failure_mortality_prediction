# System Architecture

## 1. Overview

The proposed system aims to predict the risk of one-year all-cause mortality after hospital discharge among adult patients with heart failure.

The system follows a multimodal machine learning architecture that integrates three different sources of clinical information:

1. Structured Electronic Health Records (EHR)
2. Unstructured Clinical Notes
3. Chest X-ray (CXR) Images

Each modality is processed independently to generate meaningful feature representations. These representations are subsequently combined using a multimodal fusion mechanism to produce a mortality risk prediction.

The architecture also incorporates missing modality handling, explainability, model calibration, and a user-friendly dashboard.

**Architecture Status:** Proposed. Individual technical components will be finalized after dataset exploration and experimentation.

---

## 2. High-Level System Architecture

The system consists of the following major stages:

1. Data Collection
2. Patient Cohort Selection
3. Data Integration and Preprocessing
4. Individual Modality Processing
5. Feature Extraction
6. Multimodal Fusion
7. Mortality Risk Prediction
8. Explainability and Model Evaluation
9. Application Integration and Visualization

---

## 3. Data Sources

The proposed implementation uses three datasets from PhysioNet.

| Dataset | Information | Modality |
|---|---|---|
| MIMIC-IV | Patient demographics, admissions, diagnoses, laboratory measurements and other clinical information | Structured EHR |
| MIMIC-IV-Note | Discharge summaries and other available clinical documentation | Clinical Notes |
| MIMIC-CXR | Chest X-ray images and associated metadata | Medical Images |

Access to the full datasets is subject to PhysioNet credentialing and data-use requirements.

MIMIC-IV Demo and other appropriately sourced development data may be used for initial pipeline development.

---

## 4. Patient Cohort Selection and Data Integration

### 4.1 Cohort Identification

The system will identify eligible adult patients with heart failure using appropriate ICD-9 and ICD-10 diagnosis codes.

The intended cohort includes patients who survived the index hospitalization and were discharged from the hospital.

### 4.2 Prediction Target

The prediction target is all-cause mortality within one year following discharge.

The model will estimate a risk or probability rather than provide a guaranteed outcome.

### 4.3 Data Integration

Information from the three modalities must be associated with the correct patient and index admission.

Potential identifiers and relationships will be investigated:

- Subject identifiers
- Admission identifiers
- Note identifiers
- Study identifiers
- Image identifiers

The exact matching procedure will be determined after examining the dataset schemas and available timestamps.

### 4.4 Data Leakage Prevention

Only information available at or before the prediction time will be used as input.

The prediction time is defined as the index hospital discharge.

Post-discharge information must not be used as predictive input.

Patient-level dataset splitting will be applied to prevent the same patient's information from appearing across training and testing partitions.

---

## 5. Individual Modality Processing

Each modality will have an independent preprocessing and feature extraction pipeline.

### 5.1 Structured EHR Processing

**Input:** Structured clinical information from MIMIC-IV.

Proposed processing steps:

1. Extract relevant patient and admission records.
2. Identify heart failure-related information.
3. Select clinically relevant variables.
4. Handle missing values.
5. Normalize numerical variables where appropriate.
6. Encode categorical variables.
7. Generate structured feature representations.

**Proposed model:** A baseline machine learning model followed by an appropriate neural network architecture if justified.

**Output:** Structured EHR feature representation.

**Responsible module:** Structured EHR team member.

### 5.2 Clinical Notes Processing

**Input:** Available clinical documentation from MIMIC-IV-Note.

Proposed processing steps:

1. Identify relevant clinical notes.
2. Associate notes with eligible patients and index admissions.
3. Remove irrelevant or unusable text.
4. Perform text cleaning and preprocessing.
5. Generate text representations or embeddings.
6. Train and evaluate a notes-based prediction model.

**Proposed model:** Clinical NLP model or transformer-based text encoder.

**Output:** Clinical text feature representation.

**Responsible module:** Clinical Notes team member.

### 5.3 Chest X-ray Processing

**Input:** Chest X-ray images from MIMIC-CXR.

Proposed processing steps:

1. Explore image metadata.
2. Match images with eligible patients and prediction episodes.
3. Verify image availability and timing.
4. Resize and normalize images.
5. Generate image feature representations.
6. Train and evaluate an image-based prediction model.

**Proposed model:** CNN-based architecture using transfer learning.

**Output:** Image feature representation.

**Responsible module:** Chest X-ray team member.

---

## 6. Multimodal Fusion

After individual modality processing, the extracted representations will be combined to learn from multiple clinical information sources.

### Proposed Approach: Feature-Level Fusion

The initial proposed architecture is:

1. Extract EHR features.
2. Extract clinical text embeddings.
3. Extract CXR image embeddings.
4. Transform representations into compatible dimensions.
5. Combine the representations.
6. Pass the combined representation into a prediction network.

The exact fusion technique may use concatenation, attention-based fusion, or another suitable approach based on experimental results.

**Output:** A combined multimodal feature representation.

**Responsible module:** Project Leader and integration team.

---

## 7. Mortality Risk Prediction

The fused representation will be passed to a prediction layer.

The system will estimate the probability of all-cause mortality within one year after discharge.

The model will be evaluated using suitable metrics, including:

- AUROC
- AUPRC
- Precision
- Recall
- F1-score
- Calibration metrics

The evaluation methodology will account for class imbalance and the possibility of incomplete one-year follow-up.

If outcome ascertainment or censoring requires it, survival analysis methods will also be investigated.

---

## 8. Missing Modality Handling

Real-world clinical records may not contain all three modalities for every patient.

The system will investigate approaches for handling missing modalities.

Potential approaches include:

- Modality availability indicators.
- Training with modality dropout.
- Modality-specific prediction pathways.
- Fusion using available modality representations.

The system will also distinguish missing information from conflicting information.

The final strategy will be selected after examining the actual modality availability in the cohort.

---

## 9. Explainable AI

Explainability techniques will be explored to understand the factors contributing to individual predictions.

Potential approaches:

| Modality | Proposed Explainability |
|---|---|
| EHR | SHAP feature importance |
| Clinical Notes | Text attribution methods |
| CXR | Grad-CAM or similar visual explanation techniques |
| Multimodal Model | Modality contribution analysis |

Explanations will be presented as model-derived information and will not be treated as proof of clinical causation.

---

## 10. Longitudinal Risk Analysis

The project may investigate how clinical information collected at different time points relates to mortality risk.

Potential areas include:

- Changes in laboratory measurements.
- Trends in clinical observations.
- Temporal patterns in available clinical information.

This feature is subject to data availability, a clearly defined observation window, and sufficient implementation time.

It will not be included in the mandatory initial architecture.

---

## 11. Application Architecture

The proposed application will provide a user-friendly interface for presenting model predictions and explanations.

### Frontend
**Technology:** React

Responsibilities:

- Display patient input information.
- Present predicted risk.
- Display available modality information.
- Visualize explainability results.
- Present model evaluation information.

### Backend
**Technology:** FastAPI

Responsibilities:

- Receive valid input data.
- Perform input validation.
- Communicate with trained ML models.
- Return prediction results.
- Provide explanation and modality availability information.

### Machine Learning Layer
**Technology:** Python, PyTorch and Scikit-learn

Responsibilities:

- Load trained models.
- Process input features.
- Perform multimodal fusion.
- Generate predictions.
- Generate model explanations.

The use of a persistent database and Docker will be evaluated during application development.

---

## 12. Proposed Technology Stack

| Component | Technology |
|---|---|
| Programming Language | Python |
| Data Analysis | Pandas, NumPy |
| Machine Learning | Scikit-learn |
| Deep Learning | PyTorch |
| Clinical NLP | Hugging Face Transformers |
| Image Processing | Pillow, OpenCV |
| Development Environment | Jupyter Notebook, Google Colab |
| Version Control | Git and GitHub |
| Backend | FastAPI |
| Frontend | React |
| Containerization | Docker (planned) |

---

## 13. Research and Implementation Phases

| Phase | Activities |
|---|---|
| Phase 1 | Repository setup and dataset exploration |
| Phase 2 | Cohort identification and data preprocessing |
| Phase 3 | Individual modality model development |
| Phase 4 | Multimodal fusion |
| Phase 5 | Missing modality handling and explainability |
| Phase 6 | Evaluation and application integration |
| Phase 7 | Testing, documentation and final reporting |

---

## 14. Important Design Considerations

1. All modality inputs must correspond to the correct patient and index admission.
2. Predictive inputs must be available by the defined discharge-time prediction point.
3. Data leakage must be prevented through patient-level splitting and appropriate preprocessing.
4. Missing modalities must be explicitly identified.
5. Development data must not be confused with validated research data.
6. All experiments must be reproducible.
7. Restricted MIMIC data must not be committed to GitHub or exposed through unauthorized services.
8. Model outputs must be presented as research predictions rather than clinical diagnoses.

---

## 15. Architecture Decision Status

| Component | Status |
|---|---|
| Three data sources | Selected |
| Heart failure cohort | Proposed |
| One-year mortality target | Defined conceptually |
| Cohort matching | Pending dataset exploration |
| EHR preprocessing | To be implemented |
| Clinical notes preprocessing | To be implemented |
| CXR preprocessing | To be implemented |
| Individual model architectures | To be determined |
| Fusion architecture | Proposed: feature-level fusion |
| Missing modality strategy | To be determined |
| Explainability techniques | Proposed |
| Longitudinal analysis | Optional |
| React and FastAPI integration | Proposed |
| Docker | Planned for later stage |

**Note:** This document describes the proposed architecture. Changes must be recorded as the project progresses and decisions are supported by dataset exploration and experimental results.