# Dataset Guide

## 1. Introduction

This document provides information about the datasets planned for the project, their sources, access requirements, intended usage, and initial development workflow.

The project uses three datasets from PhysioNet:

1. MIMIC-IV
2. MIMIC-IV-Note
3. MIMIC-CXR

These datasets provide structured clinical records, unstructured clinical documentation, and chest X-ray images respectively.

During the initial development phase, MIMIC-IV Demo and other suitable development data may be used to understand data structures and build preprocessing pipelines.

---

## 2. Dataset Sources

### 2.1 MIMIC-IV

**Source:** PhysioNet

**Official Link:** https://physionet.org/content/mimiciv/

**Purpose:** Structured Electronic Health Records (EHR).

MIMIC-IV contains deidentified hospital and critical care information.

Relevant information may include:

- Patient demographics.
- Hospital admissions.
- Diagnoses and medical conditions.
- Laboratory measurements.
- Vital signs.
- Medication information.
- Hospital discharge information.

**Planned Usage:**

- Identify eligible adult heart failure patients.
- Understand patient and admission information.
- Extract relevant clinical features.
- Perform data cleaning and preprocessing.
- Develop the structured EHR prediction model.

### 2.2 MIMIC-IV-Note

**Source:** PhysioNet

**Official Link:** https://physionet.org/content/mimic-iv-note/

**Purpose:** Clinical Notes Processing.

MIMIC-IV-Note provides deidentified clinical documentation associated with hospital records.

Relevant information may include:

- Discharge summaries.
- Radiology reports.
- Other available clinical documentation, depending on dataset version.

**Planned Usage:**

- Explore available clinical note types.
- Identify notes associated with eligible patients and admissions.
- Perform text preprocessing.
- Generate text embeddings.
- Develop a clinical notes-based prediction model.

### 2.3 MIMIC-CXR

**Source:** PhysioNet

**Official Link:** https://physionet.org/content/mimic-cxr/

**Purpose:** Chest X-ray Image Processing.

MIMIC-CXR contains deidentified chest radiographs and associated metadata and reports.

Relevant information may include:

- Chest X-ray images.
- Patient identifiers.
- Study identifiers.
- Image identifiers.
- Study-related metadata.
- Associated radiology reports.

**Planned Usage:**

- Explore available chest X-ray images.
- Understand image metadata.
- Associate images with eligible patients and admissions where possible.
- Perform image preprocessing.
- Extract image features using deep learning.
- Develop an image-based prediction model.

---

## 3. Initial Development Dataset: MIMIC-IV Demo

While full dataset access is pending, the team will use MIMIC-IV Demo for initial structured-data exploration.

**Official Link:** https://physionet.org/content/mimic-iv-demo/2.2/

MIMIC-IV Demo is a small publicly accessible demonstration version of MIMIC-IV.

It contains data for a limited number of patients and is intended for understanding the structure and format of MIMIC-IV.

### Planned Activities

1. Access the official MIMIC-IV Demo.
2. Download the available files.
3. Extract the dataset.
4. Explore available tables and columns.
5. Load CSV files using Pandas.
6. Understand patient and admission identifiers.
7. Examine missing values and data types.
8. Document findings in DATA_DICTIONARY.md.
9. Develop and test initial preprocessing scripts.

**Important:** MIMIC-IV Demo is intended for development and familiarization. It must not be treated as sufficient data for training and validating the final multimodal mortality prediction model.

The demo does not guarantee that the required heart failure cohort, mortality outcomes, or all three modalities will be available in sufficient quantities.

---

## 4. Dataset Access Requirements

The full MIMIC datasets are credentialed research datasets.

Team members must individually satisfy the applicable PhysioNet access requirements.

The general access process is:

1. Create a PhysioNet account.
2. Complete the required human-subjects research training.
3. Complete the required credentialing process.
4. Sign the applicable data use agreement.
5. Request access to the required datasets.
6. Wait for approval before accessing restricted data.

Official resources:

- PhysioNet: https://physionet.org/
- MIMIC-IV: https://physionet.org/content/mimiciv/
- MIMIC-IV-Note: https://physionet.org/content/mimic-iv-note/
- MIMIC-CXR: https://physionet.org/content/mimic-cxr/

Each member is responsible for following the applicable access requirements.

---

## 5. Dataset Integration Strategy

The project requires combining information from three different datasets.

The planned integration process is:

1. Identify eligible heart failure patients from structured EHR data.
2. Identify their relevant hospital admissions.
3. Locate associated clinical notes.
4. Locate associated chest X-ray studies and images.
5. Verify patient and admission relationships.
6. Verify that input information is available by the discharge-time prediction point.
7. Construct a patient-level multimodal dataset.

Potential identifiers to investigate:

| Identifier | Purpose |
|---|---|
| subject_id | Identify individual patients |
| hadm_id | Identify hospital admissions |
| note_id | Identify clinical notes |
| study_id | Identify imaging studies |
| dicom_id | Identify individual image files |

The availability and exact relationships between identifiers must be verified from the official dataset documentation.

Patient identifiers alone are not sufficient to establish that a note or image belongs to the correct admission.

---

## 6. Data Organization

The team will maintain a consistent data organization structure.

Actual patient data must remain outside the public GitHub repository.

Suggested local data structure:

```text
data/
│
├── README.md
│
├── raw/
│   ├── mimic_iv/
│   ├── mimic_iv_note/
│   └── mimic_cxr/
│
├── interim/
│   ├── ehr/
│   ├── notes/
│   └── cxr/
│
├── processed/
│   ├── ehr/
│   ├── notes/
│   └── cxr/
│
└── development/
    └── sample_data/
```

### Directory Purposes

- raw/: Original downloaded datasets.
- interim/: Intermediate files created during preprocessing.
- processed/: Processed data prepared for model development.
- development/: Small development datasets and non-sensitive test data.

Only appropriate documentation, scripts, and non-restricted sample data may be committed to GitHub.

---

## 7. Data Privacy and Security

The team must follow PhysioNet data-use requirements and institutional research guidelines.

The following rules are mandatory:

1. Never upload restricted MIMIC patient data to GitHub.
2. Never share PhysioNet passwords or credentials.
3. Never commit access tokens or private configuration files.
4. Do not share restricted data through unauthorized cloud storage or notebooks.
5. Keep actual datasets in approved storage locations.
6. Use .gitignore to prevent accidental data uploads.
7. Follow applicable requirements when using Google Colab or other cloud computing environments.

Only authorized team members may access restricted datasets in accordance with the applicable data-use agreement.

---

## 8. Dataset Responsibilities

| Dataset | Primary Responsible Member |
|---|---|
| MIMIC-IV | Member 2 – Structured EHR |
| MIMIC-IV-Note | Member 3 – Clinical Notes |
| MIMIC-CXR | Member 4 – Chest X-ray |
| Cross-dataset integration | Project Leader – Sujata Shivanand Phad |

All members should understand the overall dataset integration process.

---

## 9. Initial Dataset Exploration Tasks

Before full dataset access is available, the team will begin with the following tasks:

### Structured EHR

- Explore MIMIC-IV Demo.
- Identify relevant tables.
- Understand patient and admission identifiers.
- Inspect data types and missing values.
- Document useful columns.

### Clinical Notes

- Read the MIMIC-IV-Note documentation.
- Understand available note categories.
- Investigate the relationship between notes and hospital admissions.
- Research clinical text preprocessing.

### Chest X-ray

- Read MIMIC-CXR documentation.
- Understand the image directory and metadata structure.
- Investigate patient and study identifiers.
- Research image preprocessing and transfer learning.

### Project Leader

- Maintain dataset documentation.
- Coordinate access progress.
- Investigate cross-dataset matching.
- Define expected outputs from each modality.
- Prepare the development and integration workflow.

---

## 10. Dataset Status Tracker

| Dataset | Access Status | Intended Usage |
|---|---|---|
| MIMIC-IV | Pending | Structured EHR |
| MIMIC-IV-Note | Pending | Clinical Notes |
| MIMIC-CXR | Pending | Chest X-ray |
| MIMIC-IV Demo | Initial development | EHR exploration |

The status of each dataset will be updated as access and exploration progress.

---

## 11. Important Notes

- Dataset versions must be documented.
- All preprocessing steps must be reproducible.
- Cohort selection must follow clearly defined inclusion and exclusion criteria.
- One-year mortality labels must be constructed using appropriate outcome information.
- Data integration must avoid patient-level and temporal leakage.
- Development samples must not be used to claim final model performance.
- Dataset documentation must be updated when new information is discovered.

**Current Phase:** Dataset Familiarization and Access Preparation.

**Next Phase:** Data Exploration, Cohort Identification, and Preprocessing Pipeline Development.