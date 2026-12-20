# Team Roles and Responsibilities

## 1. Team Structure

The project consists of four members working collaboratively on the development of a multimodal machine learning system for predicting one-year post-discharge mortality in heart failure patients.

Each member will have ownership of specific modules while contributing to the overall research objectives.

| Member | Name | Role |
|---|---|---|
| Member 1 | Sujata Shivanand Phad | Project Leader |
| Member 2 | To be assigned | Structured EHR Module |
| Member 3 | To be assigned | Clinical Notes Module |
| Member 4 | To be assigned | Chest X-ray Module |

---

## 2. Individual Responsibilities

### Member 1: Sujata Shivanand Phad

**Role: Project Leader and Multimodal Integration**

Responsibilities:

- Coordinate project planning and execution.
- Maintain the GitHub repository and project documentation.
- Assign tasks and monitor team progress.
- Coordinate dataset preparation across all modalities.
- Design and implement the multimodal fusion architecture.
- Integrate outputs from individual modality models.
- Coordinate model evaluation and performance comparison.
- Oversee Explainable AI and missing modality handling.
- Review code contributions and manage pull requests.
- Ensure consistency between research objectives, implementation, and documentation.

Expected Deliverables:

- Project documentation and architecture.
- Multimodal fusion implementation.
- Integrated prediction pipeline.
- Model integration and evaluation.
- Overall project coordination.

### Member 2: To Be Assigned

**Role: Structured EHR Module**

Responsibilities:

- Study the MIMIC-IV dataset structure.
- Understand relevant patient, admission, diagnosis, and clinical measurement tables.
- Explore and identify eligible heart failure patients.
- Assist in defining the patient cohort and prediction labels.
- Perform data cleaning and preprocessing.
- Handle missing values and feature selection.
- Develop a structured-data baseline prediction model.
- Document the preprocessing methodology and findings.

Expected Deliverables:

- EHR data exploration notebook.
- Structured data preprocessing pipeline.
- EHR feature dataset.
- Baseline model and evaluation results.
- Updated data dictionary.

### Member 3: To Be Assigned

**Role: Clinical Notes Module**

Responsibilities:

- Study the MIMIC-IV-Note dataset structure.
- Understand available clinical note types.
- Explore the relationship between clinical notes and eligible patient admissions.
- Perform text cleaning and preprocessing.
- Investigate relevant clinical NLP techniques.
- Generate meaningful text representations or embeddings.
- Develop a clinical-notes-based baseline prediction model.
- Document the NLP methodology and findings.

Expected Deliverables:

- Clinical notes exploration notebook.
- Text preprocessing pipeline.
- Processed clinical text representations.
- Baseline model and evaluation results.
- Documentation of NLP experiments.

### Member 4: To Be Assigned

**Role: Chest X-ray Module**

Responsibilities:

- Study the MIMIC-CXR dataset structure.
- Understand image metadata and patient/study identifiers.
- Explore the relationship between chest X-ray images and eligible patient admissions.
- Perform image preprocessing and normalization.
- Investigate suitable CNN architectures and transfer learning techniques.
- Generate image feature representations.
- Develop a chest-X-ray-based baseline prediction model.
- Document the image-processing methodology and findings.

Expected Deliverables:

- CXR data exploration notebook.
- Image preprocessing pipeline.
- Image feature extraction implementation.
- Baseline model and evaluation results.
- Documentation of image experiments.

---

## 3. Shared Team Responsibilities

Every member is expected to:

1. Understand the overall project objective and research methodology.
2. Maintain proper documentation of assigned work.
3. Use GitHub for version control and collaboration.
4. Create separate branches for assigned development tasks.
5. Submit code through pull requests.
6. Test code before submitting contributions.
7. Communicate blockers and progress regularly.
8. Participate in weekly team meetings.
9. Understand and explain their individual contributions.
10. Respect data privacy and research ethics requirements.

---

## 4. Communication and Progress Tracking

**Primary communication:** Team discussion group.

**Task management:** GitHub Issues and GitHub Projects.

**Code collaboration:** GitHub branches and Pull Requests.

**Documentation:** Markdown files inside the `docs/` directory.

**Progress review:** Weekly team meetings.

Each member must update their assigned tasks and communicate any blockers before the weekly review.

---

## 5. Development and Collaboration Guidelines

- The `main` branch must contain stable and tested code.
- Development work should be performed on separate feature branches.
- Pull requests must be reviewed before merging.
- Every major implementation must include appropriate documentation.
- Dataset files, credentials, access tokens, and restricted patient information must not be committed to GitHub.
- Experiments must be reproducible and recorded in the experiment log.

---

## 6. Role Assignment Status

The project leader and module responsibilities have been defined. The remaining member names will be added once assignments are finalized.

| Module | Assigned Member | Status |
|---|---|---|
| Project Leadership and Integration | Sujata Shivanand Phad | Assigned |
| Structured EHR | To be assigned | Pending |
| Clinical Notes | To be assigned | Pending |
| Chest X-ray | To be assigned | Pending |

*Note: Module ownership defines primary responsibility, not exclusive responsibility. All members are expected to collaborate during integration and testing.*