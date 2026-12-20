# Data Dictionary

## 1. Purpose

This document defines the data fields, variables, identifiers, and derived features used in the project:

**Multimodal Prediction of One-Year Post-Discharge Mortality in Heart Failure Patients Using Structured EHR, Clinical Notes, and Chest X-ray Images.**

The data dictionary will help the team:
- Understand the information available in each dataset.
- Maintain consistent definitions of variables.
- Identify missing, invalid, or duplicated values.
- Document how raw data is transformed into model-ready inputs.
- Prevent data leakage during feature selection.
- Track the relationship between patients, hospital admissions, notes, and imaging studies.

**Important:** This document is initially a template. Actual column names, data types, and definitions must be verified against the downloaded dataset files and official documentation.

---

## 2. Data Sources

The project uses three primary data sources.

| Dataset | Modality | Responsible member |
|---|---|---|
| MIMIC-IV | Structured EHR | Member 2 |
| MIMIC-IV-Note | Clinical Notes | Member 3 |
| MIMIC-CXR | Chest X-ray Images | Member 4 |

The project leader will coordinate the integration of the three modalities.

---

## 3. Identifier Documentation

Identifiers are important for connecting records across datasets.

The team must verify which identifiers are available in each downloaded dataset and how they relate to one another.

| Identifier | Expected purpose | Verification status |
|---|---|---|
| subject_id | Identify a patient | To verify |
| hadm_id | Identify a hospital admission | To verify |
| note_id | Identify a clinical note | To verify |
| study_id | Identify an imaging study | To verify |
| dicom_id | Identify an individual imaging file | To verify |

These are identifiers to investigate, not a guarantee that every identifier appears in every dataset.

**Rules:**
- Never assume two records belong to the same patient without verifying their identifiers.
- Document the matching process used between datasets.
- Preserve the original identifiers during preprocessing.
- Do not use patient identifiers as predictive model features.

---

## 4. Structured EHR Data Dictionary

**Responsible member:** Member 2

The structured EHR member will explore MIMIC-IV and document relevant tables and columns.

| Field name | Table name | Data type | Description | Unit | Missing values | Available by discharge? |
|---|---|---|---|---|---|---|
| To be filled | To be filled | To be filled | To be filled | If applicable | To be filled | Yes / No / Verify |

### Categories to investigate

- Patient demographics
- Hospital admissions
- Admission and discharge information
- Diagnoses
- Laboratory measurements
- Vital signs
- Procedures
- Medication information

These are exploration categories, not confirmed final model inputs.

### Required documentation

For each selected variable, record:
1. Original column name.
2. Source table.
3. Meaning of the variable.
4. Data type.
5. Measurement unit, if applicable.
6. Missing-value percentage.
7. Whether the information is available at or before discharge.
8. Any preprocessing or transformation performed.

---

## 5. Clinical Notes Data Dictionary

**Responsible member:** Member 3

The clinical notes member will investigate the available documentation in MIMIC-IV-Note and identify suitable text inputs.

| Field name | Source file/table | Data type | Description | Text category | Missing values | Available by discharge? |
|---|---|---|---|---|---|---|
| To be filled | To be filled | To be filled | To be filled | To be verified | To be filled | Yes / No / Verify |

### Categories to investigate

- Note types available in the dataset
- Note identifiers
- Patient and admission identifiers
- Note timestamps
- Text content
- Duplicate or repeated notes

### Required documentation

For every selected note type, record:
1. How the note is identified.
2. How it is linked to a patient or admission.
3. What its timestamp represents.
4. Whether its content was available by discharge.
5. Whether it contains duplicate or repeated information.
6. How it will be cleaned and prepared for NLP.

**Important:** Notes created after discharge must not be used as prediction inputs for a discharge-time prediction task.

---

## 6. Chest X-ray Data Dictionary

**Responsible member:** Member 4

The chest X-ray member will explore MIMIC-CXR and document imaging metadata and image-file relationships.

| Field name | Source file/table | Data type | Description | Unit / format | Missing values | Available by discharge? |
|---|---|---|---|---|---|---|
| To be filled | To be filled | To be filled | To be filled | To be verified | To be filled | Yes / No / Verify |

### Categories to investigate

- Patient identifiers
- Study identifiers
- Image identifiers
- Study timestamps
- Image file paths
- Available image views
- Associated metadata

### Required documentation

For each selected imaging record, document:
1. How the image is identified.
2. How it is linked to a patient or admission.
3. The imaging timestamp.
4. Whether the image was available by discharge.
5. Image dimensions and file format.
6. Any preprocessing or normalization applied.

**Important:** The team must verify the relationship between MIMIC-CXR studies and the selected hospital admissions before using images for model training.

---

## 7. Outcome Variable

The primary prediction target is **one-year all-cause mortality after hospital discharge**.

The exact operational definition must be finalized after examining the available outcome and follow-up information.

| Variable | Description | Status |
|---|---|---|
| Index discharge date | Discharge date of the selected admission | To define |
| Death date | Date of death, if available | To verify |
| Follow-up information | Information needed to establish outcome status | To verify |
| Mortality label | Derived target for model training | To define |

### Proposed label interpretation

- **1:** Death within one year after the index discharge.
- **0:** Confirmed survival through the one-year follow-up period.
- **Unknown / excluded:** Outcome cannot be reliably established.

The team must investigate follow-up completeness and censoring before assigning labels. A patient with no recorded death is not automatically a confirmed one-year survivor.

---

## 8. Derived Features

Derived features are created from one or more original dataset fields during preprocessing.

| Feature name | Source variables | Transformation | Responsible member | Status |
|---|---|---|---|---|
| To be defined | To be defined | To be defined | To be assigned | Pending |

Examples of possible derived features to investigate:
- Age at admission
- Length of hospital stay
- Summary statistics of selected measurements
- Clinical text representations
- Image embeddings

These are candidate features only. Their suitability must be evaluated before inclusion.

---

## 9. Missing Data Documentation

Each modality owner must document missingness before deciding how to handle it.

| Variable / modality | Total records | Missing records | Missing percentage | Planned handling |
|---|---:|---:|---:|---|
| To be filled | To be filled | To be filled | To be calculated | To be decided |

The team should distinguish between:
- Missing individual measurements.
- Missing clinical notes.
- Missing chest X-ray images.
- Missing patient or admission identifiers.
- Missing outcome follow-up information.

Missing modalities must be documented separately from missing individual features.

---

## 10. Data Leakage Prevention

Since the prediction is made at hospital discharge, all predictive inputs must be available at or before the discharge prediction point.

The team must:
- Exclude information recorded after discharge from input features.
- Verify timestamps before joining records.
- Avoid using future outcome information as a feature.
- Keep patient-level separation between training, validation, and test sets.
- Document any variable that could indirectly reveal the outcome.

The outcome label may use post-discharge follow-up information, but that information must never become a model input.

---

## 11. Data Dictionary Maintenance

Each modality owner is responsible for maintaining their section.

Whenever a new variable is:
- Added to the dataset,
- Removed during preprocessing,
- Transformed,
- Renamed, or
- Used in model training,

the corresponding documentation must be updated.

The project leader will review the dictionary during integration.

---

## 12. Current Status

| Section | Status |
|---|---|
| Identifier documentation | Pending verification |
| Structured EHR variables | Pending dataset exploration |
| Clinical notes variables | Pending dataset exploration |
| Chest X-ray metadata | Pending dataset exploration |
| Outcome definition | Pending verification |
| Derived features | Pending |
| Missing data analysis | Pending |
| Leakage review | Pending |

**Document status:** Initial template  
**Last updated:** December 2026

**Next update:** After the team completes its first dataset exploration.