# Experiment Log

## 1. Purpose

This document records all experiments conducted during the development of the project:

**Multimodal Prediction of One-Year Post-Discharge Mortality in Heart Failure Patients Using Structured EHR, Clinical Notes, and Chest X-ray Images.**

The experiment log helps the team:
- Maintain a record of experiments.
- Compare different preprocessing techniques.
- Track model configurations and performance.
- Understand successful and unsuccessful approaches.
- Avoid repeating experiments unnecessarily.
- Support research findings with documented evidence.
- Maintain reproducibility.

**Responsible person:** The member conducting an experiment must document it. The project leader will review and maintain the overall experiment history.

---

## 2. Experiment Tracking Rules

Every experiment must follow these rules:

1. Assign a unique experiment ID.
2. Clearly define the objective before starting.
3. Record the dataset version and relevant data subset.
4. Document preprocessing and feature selection.
5. Record model architecture and hyperparameters, where applicable.
6. Save evaluation results.
7. Record observations and limitations.
8. Explain the decision taken after the experiment.
9. Keep code and results linked to the relevant GitHub branch, commit, or approved storage location.

**Important:** Never record patient-identifiable information, raw clinical notes, restricted patient data, access credentials, or sensitive file paths in this document or public GitHub.

---

## 3. Experiment Categories

Experiments will be organized into the following categories.

| Category | Purpose |
|---|---|
| Dataset Exploration | Understand dataset structure and availability |
| Data Quality Analysis | Investigate missing values, duplicates, and inconsistencies |
| Cohort Selection | Test and validate heart failure cohort definitions |
| EHR Preprocessing | Test structured data cleaning and feature engineering |
| Notes Preprocessing | Test clinical text cleaning and representation |
| CXR Preprocessing | Test image preparation and feature extraction |
| Baseline Models | Establish individual modality performance |
| Multimodal Fusion | Test combinations of multiple modalities |
| Missing Modality Handling | Evaluate model behavior when a modality is unavailable |
| Explainability | Investigate model explanations |
| Calibration | Evaluate whether predicted probabilities are reliable |
| Application Testing | Test prediction and explanation integration |

---

## 4. Experiment Record Template

Copy this section for every new experiment.

### Experiment ID: EXP-001

**Experiment title:**

**Date started:**

**Date completed:**

**Conducted by:**

**Experiment category:**

**Status:** Planned / In Progress / Completed / Failed

### A. Objective

What are we trying to investigate?

### B. Research Question

What specific question should this experiment answer?

### C. Dataset Information

| Item | Details |
|---|---|
| Dataset | To be filled |
| Dataset version | To be filled |
| Data subset / cohort | To be filled |
| Number of records | To be filled |
| Number of patients | To be filled, if applicable |
| Data split | To be filled, if applicable |

Do not include patient identifiers or patient-level records.

### D. Methodology

Describe the procedure followed.

Include:
- Data preparation.
- Feature selection.
- Preprocessing methods.
- Model or algorithm used.
- Training configuration.
- Evaluation approach.

### E. Tools and Libraries

| Tool / Library | Version | Purpose |
|---|---|---|
| Python | To be filled | Programming |
| Pandas | To be filled | Data manipulation |
| NumPy | To be filled | Numerical operations |
| Scikit-learn | To be filled | Machine learning |
| PyTorch | To be filled | Deep learning, if used |

Add other relevant tools as needed.

### F. Model Configuration

Complete this section for model experiments.

| Parameter | Value |
|---|---|
| Model architecture | To be filled |
| Learning rate | To be filled |
| Batch size | To be filled |
| Number of epochs | To be filled |
| Optimizer | To be filled |
| Loss function | To be filled |
| Random seed | To be filled |

For non-model experiments, mark this section as Not Applicable.

### G. Evaluation Results

Record appropriate evaluation metrics.

| Metric | Result |
|---|---|
| AUROC | To be filled |
| AUPRC | To be filled |
| Accuracy | To be filled |
| Precision | To be filled |
| Recall / Sensitivity | To be filled |
| Specificity | To be filled |
| F1-score | To be filled |
| Calibration metric | To be filled, if applicable |

Not every metric applies to every experiment. Select metrics appropriate to the research question and class distribution.

For a mortality-risk prediction project, do not rely on accuracy alone. Include discrimination, calibration, and clinically relevant threshold-based evaluation where appropriate.

### H. Observations

What did we observe?

- 
- 
- 

### I. Limitations

What problems or limitations affected the experiment?

- 
- 
- 

### J. Conclusion and Decision

**Conclusion:**

**Decision:** Continue / Modify / Reject / Repeat / Further Investigation

**Reason:**

### K. References and Supporting Files

- Notebook or script:
- GitHub branch / commit / Pull Request:
- Result files:
- Research references:

---

## 5. Planned Initial Experiments

The following experiments are planned. They are not completed results.

| Experiment ID | Experiment | Objective | Status |
|---|---|---|---|
| EXP-001 | Dataset Structure Exploration | Understand available tables, files, and identifiers | Planned |
| EXP-002 | Dataset Quality Analysis | Investigate missing values, duplicates, and data quality | Planned |
| EXP-003 | Cohort Selection | Develop and validate the heart failure cohort | Planned |
| EXP-004 | EHR Preprocessing | Prepare structured variables | Planned |
| EXP-005 | Clinical Notes Preprocessing | Prepare suitable clinical text inputs | Planned |
| EXP-006 | CXR Preprocessing | Prepare suitable chest X-ray images | Planned |
| EXP-007 | EHR Baseline | Establish structured EHR model performance | Planned |
| EXP-008 | Notes Baseline | Establish clinical notes model performance | Planned |
| EXP-009 | CXR Baseline | Establish chest X-ray model performance | Planned |
| EXP-010 | Multimodal Fusion | Evaluate combined modality performance | Planned |
| EXP-011 | Missing Modality Evaluation | Evaluate performance with unavailable modalities | Planned |
| EXP-012 | Explainability Analysis | Investigate model explanations | Planned |
| EXP-013 | Calibration Evaluation | Assess predicted probability reliability | Planned |

Additional experiments can be added as the project evolves.

---

## 6. Model Comparison Table

Use this section to compare models evaluated on the same prediction task and compatible evaluation splits.

| Model ID | Input modality | Model type | AUROC | AUPRC | Calibration | Notes |
|---|---|---|---|---|---|---|
| To be filled | EHR | To be filled | Pending | Pending | Pending | Pending |
| To be filled | Clinical Notes | To be filled | Pending | Pending | Pending | Pending |
| To be filled | CXR | To be filled | Pending | Pending | Pending | Pending |
| To be filled | Multimodal | To be filled | Pending | Pending | Pending | Pending |

**Comparison rules:**
- Use consistent patient-level data splits.
- Avoid comparing results from different cohorts as if they were directly comparable.
- Report the number of patients and outcome distribution for each evaluation.
- Document how missing modalities were handled.
- Report uncertainty, such as confidence intervals, where feasible.

---

## 7. Reproducibility Checklist

Before marking an experiment as completed, verify:

- [ ] Experiment ID assigned.
- [ ] Objective documented.
- [ ] Dataset version recorded.
- [ ] Cohort and data split documented.
- [ ] Preprocessing steps recorded.
- [ ] Model configuration recorded, if applicable.
- [ ] Random seed recorded, where applicable.
- [ ] Evaluation metrics recorded.
- [ ] Observations and limitations documented.
- [ ] Code or notebook linked.
- [ ] Results saved in an approved location.
- [ ] No restricted patient data or credentials committed to GitHub.

---

## 8. Important Research Considerations

### Data leakage

All predictive features must be available at or before the discharge prediction point. Post-discharge information may be used to establish the outcome label, but never as a predictive input.

### Patient-level separation

A patient's records must not leak across training, validation, and test sets. Splitting should be performed at the patient level, with the cohort and evaluation design documented.

### Class imbalance

One-year mortality may be less frequent than survival. Evaluate the impact of class imbalance and use suitable metrics.

### Calibration

A model predicting a 30% mortality risk should be evaluated to determine whether predictions around that probability correspond to observed outcomes at a similar rate.

### Missing modalities

Document whether each experiment uses complete cases, missingness-aware methods, or another strategy. Do not silently discard patients with missing modalities.

### Reproducibility

Record enough information to allow another team member to understand and reproduce the experiment without needing to guess the procedure.

---

## 9. Experiment Status Summary

Update this table during project reviews.

| Category | Planned | In Progress | Completed |
|---|---:|---:|---:|
| Dataset exploration | 1 | 0 | 0 |
| Data quality and cohort | 2 | 0 | 0 |
| Modality preprocessing | 3 | 0 | 0 |
| Baseline models | 3 | 0 | 0 |
| Multimodal experiments | 1 | 0 | 0 |
| Evaluation and explainability | 3 | 0 | 0 |

Update the counts as experiments are added or their statuses change.

---

## 10. Document Maintenance

- Every experiment must have its own record.
- Do not overwrite previous experiment results.
- If an experiment is repeated with different configurations, create a new experiment ID.
- Update the model comparison table when relevant.
- Keep failed experiments documented because they can provide useful research insights.
- The project leader will review experiment records before final research analysis.

**Document status:** Initial template  
**Last updated:** December 2026

**Next update:** After the first dataset exploration experiment.