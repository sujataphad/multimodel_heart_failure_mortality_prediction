# Project Overview

## Project Title

**Multimodal Prediction of One-Year Post-Discharge Mortality in Heart Failure Patients Using Structured EHR, Clinical Notes, and Chest X-ray Images**

## 1. Introduction

Heart failure is a serious cardiovascular condition that requires continuous monitoring and appropriate post-discharge care. Predicting the risk of mortality after hospital discharge can help identify patients who may require closer follow-up and additional clinical attention.

This project aims to develop a multimodal machine learning system that predicts the risk of all-cause mortality within one year after hospital discharge among adult patients with heart failure.

The proposed system combines three sources of clinical information:

- Structured Electronic Health Records (EHR)
- Unstructured Clinical Notes
- Chest X-ray (CXR) Images

## 2. Problem Statement

Traditional predictive models often rely on a single source of patient information. However, clinical information is distributed across structured medical records, textual clinical documentation, and medical images.

This project investigates whether combining these different modalities can improve one-year post-discharge mortality risk prediction in heart failure patients.

## 3. Project Objectives

1. Identify an eligible heart failure patient cohort.
2. Extract relevant information from structured EHR data.
3. Process clinical notes to obtain meaningful textual representations.
4. Process chest X-ray images using deep learning techniques.
5. Develop individual predictive models for each modality.
6. Design a multimodal fusion architecture.
7. Investigate missing and conflicting modality information.
8. Apply Explainable AI techniques to interpret model predictions.
9. Evaluate predictive performance, calibration, and robustness.
10. Develop a user-friendly interface for presenting model predictions and explanations.

## 4. Dataset Sources

The project plans to use the following PhysioNet datasets:

- MIMIC-IV: Structured electronic health records.
- MIMIC-IV-Note: Clinical documentation.
- MIMIC-CXR: Chest X-ray images and associated reports.

Access to credentialed datasets is subject to PhysioNet requirements and approval.

MIMIC-IV Demo and other appropriately sourced development data may be used for initial pipeline development.

## 5. Proposed Methodology

1. Data collection and cohort identification.
2. Data cleaning and preprocessing.
3. Feature extraction from each modality.
4. Individual modality model development.
5. Multimodal feature fusion.
6. Missing modality handling.
7. Model evaluation and explainability.
8. Application development and integration.

## 6. Expected Outcomes

- Individual modality prediction models.
- An integrated multimodal prediction model.
- Comparative performance evaluation.
- Explainability of model predictions.
- Missing modality robustness analysis.
- A demonstration dashboard.

## 7. Technology Stack

| Area             | Technologies                   |
|------------------|--------------------------------|
| Programming      | Python                         |
| Data Analysis    | Pandas, NumPy                  |
| Machine Learning | Scikit-learn                   |
| Deep Learning    | PyTorch                        |
| NLP              | Hugging Face Transformers      |
| Image Processing | Pillow, OpenCV                 |
| Development      | Jupyter Notebook, Google Colab |
| Version Control  | Git, GitHub                    |
| Backend          | FastAPI                        |
| Frontend         | React                          |
| Containerization | Docker (planned)               |

Technologies may be revised based on implementation requirements and available computational resources.

## 8. Project Team

- Project Leader: Sujata Phad
- Member 2: Mansi Patil
- Member 3: Rutuja Gawali
- Member 4: Shital Devkate

## 9. Important Research Considerations

- The prediction target is one-year all-cause mortality after discharge.
- Patients who die during the index hospitalization are excluded from the intended cohort.
- Patient-level data splitting will be used to prevent data leakage.
- Development data must not be presented as validated research results.
- Restricted patient data must never be uploaded to public repositories.
- Model predictions are research outputs, not clinical diagnoses or treatment recommendations.

## 10. Project Status

**Current Phase:** Repository Setup and Project Organization

**Next Phase:** Dataset Exploration and Development Environment Setup
