# Development Environment Setup Guide

## 1. Purpose

This guide explains how every team member should set up the development environment for the project.

By following the same setup, we can:
- Maintain a consistent development environment.
- Avoid unnecessary dependency conflicts.
- Collaborate through Git and GitHub.
- Run Python notebooks and scripts.
- Share code without sharing restricted patient data.
- Prepare for future model development and application integration.

**Important:** We will begin with a simple setup. Advanced tools such as Docker and deployment services will be introduced only when required.

---

## 2. Tools and Technologies

| Tool | Purpose | Status |
|---|---|---|
| Python | Main programming language | Required |
| VS Code | Code editor | Recommended |
| Git | Version control | Required |
| GitHub | Team collaboration and repository hosting | Required |
| Google Colab | Initial data exploration and experiments | Recommended |
| Jupyter Notebook | Interactive Python development | Recommended |
| Pandas | Data manipulation | Required |
| NumPy | Numerical operations | Required |
| Matplotlib / Seaborn | Data visualization | Required |
| Scikit-learn | Machine learning and evaluation | Required |
| PyTorch | Deep learning | Planned |
| Transformers | Clinical text processing | Planned |
| FastAPI | Backend API | Planned |
| React | Frontend dashboard | Planned |
| Docker | Environment packaging | Later phase |

The team does not need to install every technology on the first day.

---

## 3. Software Installation

Every member should install the following tools.

### 3.1 Python

Download Python from:

https://www.python.org/downloads/

Recommended:
- Use a supported Python 3 version compatible with the project's selected libraries.
- During Windows installation, enable the option to add Python to PATH.

Verify installation:

```bash
python --version
```

If that does not work on Windows, try:

```bash
py --version
```

### 3.2 Visual Studio Code

Download:

https://code.visualstudio.com/

Recommended extensions:
- Python
- Jupyter
- Pylance
- GitLens (optional)

### 3.3 Git

Download:

https://git-scm.com/downloads

Verify installation:

```bash
git --version
```

Configure your Git identity using the name and email associated with your GitHub contributions:

```bash
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```

Check configuration:

```bash
git config --global --list
```

### 3.4 GitHub

Visit:

https://github.com/

Every team member must:
1. Create or use their own GitHub account.
2. Share their GitHub username with the project leader.
3. Accept the repository invitation.
4. Verify that they can access the project repository.

Never share GitHub passwords or personal access tokens with other members.

---

## 4. Repository Setup

The project repository is:

`multimodel_heart_failure_mortality_prediction`

Every member should work from the same central repository.

### Step 1: Clone the repository

Open the terminal in VS Code and run:

```bash
git clone YOUR_REPOSITORY_URL
```

Replace `YOUR_REPOSITORY_URL` with the actual GitHub repository URL.

### Step 2: Enter the project directory

```bash
cd multimodel_heart_failure_mortality_prediction
```

### Step 3: Open the project in VS Code

```bash
code .
```

If the command is unavailable, open the folder directly through VS Code.

### Step 4: Verify repository status

```bash
git status
```

---

## 5. Python Environment Setup

Each member should create an independent Python virtual environment.

This prevents project dependencies from interfering with other Python projects.

### Windows

```bash
python -m venv venv
```

Activate it:

```bash
venv\Scripts\activate
```

### macOS / Linux

```bash
python3 -m venv venv
```

Activate it:

```bash
source venv/bin/activate
```

Once activated, install the initial dependencies:

```bash
pip install numpy pandas matplotlib seaborn scikit-learn jupyter ipykernel
```

Save the installed dependencies:

```bash
pip freeze > requirements.txt
```

**Note:** The team should coordinate changes to the shared `requirements.txt` file. Do not independently replace it with unrelated environment packages.

The `venv/` directory must not be pushed to GitHub.

---

## 6. Google Colab Setup

Google Colab will be used for initial exploration and experiments, especially when working with notebooks or when local hardware is insufficient.

Visit:

https://colab.research.google.com/

Each member should:
1. Sign in using their own account.
2. Create a test notebook.
3. Run a simple Python statement.
4. Learn how to execute notebook cells.
5. Learn how to save and download notebooks.

Test:

```python
print("Project environment is ready!")
```

**Data security:** Do not upload credentialed MIMIC data to Colab or another cloud environment until the team has verified that the applicable PhysioNet data-use agreement permits that environment and its storage/access arrangements.

---

## 7. Git and GitHub Collaboration Workflow

We will use a branch-based workflow to avoid members directly overwriting each other's work.

### Branch structure

- `main` — stable project version.
- `dev` — integration branch.
- `feature/ehr-processing` — structured EHR work.
- `feature/notes-processing` — clinical notes work.
- `feature/cxr-processing` — chest X-ray work.
- `feature/fusion-model` — multimodal fusion work.

The project leader will coordinate shared branches and integration.

### Step 1: Get the latest changes

Before starting work:

```bash
git checkout dev
git pull origin dev
```

### Step 2: Create your feature branch

Example:

```bash
git checkout -b feature/ehr-processing
```

Use the branch assigned to your task.

### Step 3: Make changes

Work only on the files related to your assigned task.

### Step 4: Check changes

```bash
git status
```

### Step 5: Stage changes

```bash
git add .
```

### Step 6: Commit changes

```bash
git commit -m "Add initial EHR exploration"
```

### Step 7: Push your branch

```bash
git push -u origin feature/ehr-processing
```

### Step 8: Create a Pull Request

On GitHub:
1. Open the project repository.
2. Select the option to create a Pull Request.
3. Set the base branch to `dev`.
4. Set the comparison branch to your feature branch.
5. Describe what you changed.
6. Submit the Pull Request.

The project leader or an assigned reviewer will review the changes before merging.

**Important:** Do not push experimental or unfinished changes directly into `main`.

---

## 8. Initial Python Project Test

After installing Python and the required libraries, create a temporary test file named `environment_test.py`.

Run:

```python
import numpy as np
import pandas as pd
import matplotlib
import sklearn

print("NumPy:", np.__version__)
print("Pandas:", pd.__version__)
print("Matplotlib:", matplotlib.__version__)
print("Scikit-learn:", sklearn.__version__)

print("Environment setup successful!")
```

Run it using:

```bash
python environment_test.py
```

If the script executes without errors, the initial Python setup is successful.

---

## 9. Data Storage and Security

The repository will contain code, documentation, and approved non-sensitive examples.

It must not contain:
- Restricted MIMIC patient data.
- Raw clinical notes.
- Chest X-ray images from restricted datasets.
- Patient-level processed datasets.
- Credentials or access tokens.
- Private `.env` files.
- Personal information.

### Local data organization

Each member should maintain their own local data directory following the project structure:

```text
data/
├── raw/
├── interim/
├── processed/
└── development/
```

These directories are for local use and must be excluded from Git tracking.

The `data/README.md` file should explain the directory structure without containing patient data.

---

## 10. Troubleshooting

| Problem | Possible solution |
|---|---|
| Python command not recognized | Check Python installation and PATH |
| Git command not recognized | Reinstall Git and reopen terminal |
| Virtual environment not activating | Check the activation command for your operating system |
| Module not found | Activate the virtual environment and install the missing dependency |
| Git push rejected | Pull and reconcile remote changes before pushing again |
| Cannot access repository | Check GitHub invitation and account |
| Notebook kernel not found | Install and select the project's Python environment |
| Merge conflict | Ask the project leader for help before resolving unfamiliar conflicts |

---

## 11. Initial Setup Checklist

Every team member must complete these steps:

- [ ] Install Python.
- [ ] Install VS Code.
- [ ] Install Git.
- [ ] Create or verify GitHub account.
- [ ] Accept repository invitation.
- [ ] Clone the project repository.
- [ ] Create and activate virtual environment.
- [ ] Install initial Python libraries.
- [ ] Run the Python environment test.
- [ ] Create and run a Google Colab notebook.
- [ ] Understand basic Git commands.
- [ ] Create a feature branch.
- [ ] Push a small test change.
- [ ] Open a Pull Request.

---

## 12. Completion Criteria

A team member is considered ready to begin development when they can:

1. Open the project repository locally.
2. Run a Python script.
3. Execute a Jupyter notebook.
4. Install and import project dependencies.
5. Create and switch Git branches.
6. Commit and push code.
7. Create a Pull Request.
8. Follow the project's data security rules.

**Document status:** Initial version  
**Last updated:** December 2026

**Next step:** Complete the setup checklist before beginning assigned dataset exploration tasks.