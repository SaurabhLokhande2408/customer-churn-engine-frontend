<div align="center">
  <img src="frontend/public/logo.jpg" alt="MEOW Logo" width="84" height="84" />
  <h1>MEOW — Model Evaluation &amp; Optimization Workbench</h1>
  <p>
    <strong>A modular full-stack machine learning experimentation platform for Telecom Customer Churn Prediction</strong>
  </p>
  <p>
    Baseline Benchmarking · 5-Fold Cross-Validation · Randomized Hyperparameter Tuning · Soft Voting &amp; Stacking Ensembles · Live WebSocket Telemetry
  </p>
</div>

---

## Project Overview

**MEOW (Model Evaluation & Optimization Workbench)** is a full-stack machine learning experimentation and evaluation platform built around Telecom Customer Churn Prediction. Rather than serving as a simple single-model inference app or an automated production retention system, MEOW is engineered to support the end-to-end **ML experimentation lifecycle**:

- Benchmarking **9 baseline classification algorithms** on a common test split.
- Running **5-fold cross-validation** and **randomized hyperparameter optimization (`RandomizedSearchCV`)** across top candidate models.
- Constructing and evaluating **Soft Voting** and **5-Fold Stacking** ensemble architectures.
- Visualizing comparative metrics, confusion matrices, and live training execution logs through an interactive **React + Vite** dashboard backed by **FastAPI**.

---

## 1. Machine Learning Pipeline

MEOW structures experimentation as a staged, reproducible pipeline from raw tabular data to interactive evaluation:

```mermaid
flowchart LR
    A[Dataset] --> B[Data Preprocessing]
    B --> C[Train-Test Split]
    C --> D[Baseline Model Training]
    D --> E[Cross-Validation]
    E --> F[Hyperparameter Optimization]
    F --> G[Ensemble Learning]
    G --> H[Model Evaluation]
    H --> I[Interactive Dashboard]
```

- **Data Preprocessing:** Handles missing-value imputation, categorical feature encoding, and feature scaling where required by distance- or margin-based algorithms (e.g., KNN, Logistic Regression, SVM).
- **Train-Test Split:** Separates evaluation data (`1,409` test samples) to measure out-of-sample generalization.
- **Baseline Benchmarking & Cross-Validation:** Establishes reference metrics across 9 distinct model families.
- **Hyperparameter Optimization:** Tunes 5 selected algorithms using `RandomizedSearchCV` optimizing Average Precision (PR-AUC).
- **Ensemble Learning & Evaluation:** Combines tuned/base learners into Soft Voting and Stacking classifiers and exposes metrics, confusion matrices, and live logs to the frontend workbench.

> **Known Limitation — Preprocessing Leakage:** Where preprocessing (such as imputation, encoding, or scaling) is applied prior to splitting or outside fold-level `Pipeline` boundaries, statistical properties of the full dataset can leak into validation/test evaluation. Wrapping all transformations strictly inside `scikit-learn` `Pipeline` / `ColumnTransformer` objects fit only on training folds is planned as a core improvement.

---

## 2. Baseline Models

MEOW implements **9 classification algorithms** spanning linear, distance-based, tree-based, kernel, probabilistic, and gradient-boosted families:

1. **Logistic Regression**
2. **K-Nearest Neighbors (KNN)**
3. **Decision Tree**
4. **Random Forest**
5. **Support Vector Machine (SVM)**
6. **Naive Bayes**
7. **XGBoost**
8. **CatBoost**
9. **LightGBM**

### Purpose of Baseline Benchmarking
Baseline benchmarking establishes an empirical performance floor across diverse inductive biases before investing compute in hyperparameter search or ensembling. It reveals how linear boundaries, non-linear kernels, bagging, and gradient boosting respond to class imbalance and feature interactions on the same dataset split.

---

## 3. Hyperparameter Optimization

MEOW uses **`RandomizedSearchCV`** to explore hyperparameter spaces efficiently across the strongest candidate model families:

| Parameter | Configuration |
| --- | --- |
| **Search Strategy** | `RandomizedSearchCV` |
| **Cross-Validation** | 5-Fold Cross-Validation |
| **Candidates per Model** | 30 randomized candidates |
| **Models Selected** | 5 models (`XGBoost`, `CatBoost`, `LightGBM`, `Random Forest`, `Logistic Regression`) |
| **Refitting Metric** | Average Precision (`average_precision` / PR-AUC) |
| **Total Model Fits** | `5 models × 30 candidates × 5 folds = 750 fits` |

### Why Randomized Search + Average Precision?
Unlike exhaustive grid search, randomized search samples continuous and discrete parameter distributions with a fixed compute budget, covering wider regions of high-impact hyperparameters. Refitting on **Average Precision** prioritizes ranking quality on the minority churn class (`Class 1`) rather than raw accuracy, which can be dominated by the majority non-churn class.

---

## 4. Baseline Performance

Evaluated on the Telecom Customer Churn test set (`1,409` samples):

| Model | Accuracy | Precision | Recall | F1 |
|---|---:|---:|---:|---:|
| KNN | 80.06% | 61.65% | 65.78% | 63.65% |
| Logistic Regression | 84.53% | 73.08% | 66.04% | 69.38% |
| Decision Tree | 78.85% | 59.27% | 64.97% | 61.99% |
| Random Forest | 83.96% | 75.52% | 58.56% | 65.96% |
| SVM | 84.67% | 75.82% | 62.03% | 68.24% |
| Naive Bayes | 73.31% | 49.84% | 84.22% | 62.62% |
| XGBoost | 85.73% | 75.67% | 68.18% | 71.73% |
| CatBoost | 85.66% | 76.71% | 66.04% | 70.98% |
| LightGBM | 85.45% | 74.78% | 68.18% | 71.33% |

- **Baseline XGBoost ROC-AUC:** `91.46%`

---

## 5. Tuned Model Results

Results after 5-fold `RandomizedSearchCV` refit on Average Precision:

| Model | F1 | ROC-AUC | PR-AUC |
|---|---:|---:|---:|
| XGBoost | 70.55% | 91.27% | 79.09% |
| CatBoost | 70.07% | 91.30% | 78.92% |
| LightGBM | 70.07% | 91.16% | 78.63% |
| Random Forest | 68.15% | 89.99% | 76.10% |
| Logistic Regression | 69.58% | 90.38% | 77.31% |

- **Best Cross-Validation Average Precision:** **CatBoost — `79.53%`**

> **Baseline vs. Tuned Observations:** Hyperparameter optimization does **not** guarantee higher scores on every metric. While tuning improved F1 for Random Forest (`65.96%` → `68.15%`) and Logistic Regression (`69.38%` → `69.58%`) and optimized PR-AUC across candidates, default-parameter gradient boosters (XGBoost, CatBoost, LightGBM) achieved slightly higher single-threshold F1 on the baseline split (`71.73%`, `70.98%`, `71.33%`) than their AP-refitted counterparts (`70.55%`, `70.07%`, `70.07%`).

---

## 6. Ensemble Learning

MEOW implements two complementary ensemble paradigms:

### Soft Voting Classifier
- **Base Estimators:** `XGBoost`, `CatBoost`, `LightGBM`
- **Mechanism:** Uses probability-based predictions (`predict_proba`) from each gradient-boosted estimator and averages the predicted class probabilities to determine the final classification. Averaging calibrated/well-ranked probabilities reduces individual model variance.

**Verified Soft Voting Results:**

| Metric | Score |
|---|---:|
| **Accuracy** | 85.24% |
| **Precision** | 75.62% |
| **Recall** | 65.51% |
| **F1-score** | 70.20% |
| **ROC-AUC** | 91.35% |
| **PR-AUC** | 79.06% |

### Stacking Classifier
- **Base Learners:** `XGBoost`, `KNN`, `Logistic Regression`, `Random Forest`
- **Meta-Learner:** `Logistic Regression`
- **Configuration:**
  - `5-fold StratifiedKFold` out-of-fold cross-validation
  - Probability-based predictions (`predict_proba`)
  - `passthrough=False` (the meta-learner trains strictly on base-learner probability outputs)
- **Mechanism:** Rather than weighting all models equally, stacking trains a second-level meta-model (`Logistic Regression`) on out-of-fold probability predictions generated by heterogeneous base learners (tree ensembles, linear models, and nearest-neighbor classifiers), learning how to combine their complementary strengths without leaking training targets.

---

## 7. Evaluation Methodology

Because telecom churn datasets are class-imbalanced (`1,035` non-churn vs. `374` churn in the test set), relying on Accuracy alone can mask poor minority-class detection. MEOW evaluates models across complementary threshold-dependent and threshold-independent metrics:

- **Accuracy:** Overall proportion of correct predictions across both classes.
- **Precision:** Proportion of predicted churners that actually churned (`TP / (TP + FP)`), measuring false-alarm cost.
- **Recall:** Proportion of actual churners correctly identified (`TP / (TP + FN)`), measuring missed-churn risk.
- **F1-Score:** Harmonic mean of Precision and Recall, balancing false positives and false negatives at a given threshold.
- **ROC-AUC:** Area under the Receiver Operating Characteristic curve, measuring class separability across all classification thresholds.
- **PR-AUC (Average Precision):** Area under the Precision–Recall curve, focusing specifically on positive-class (`Churn = 1`) ranking quality under class imbalance.
- **Confusion Matrix:** Exact breakdown of True Negatives, False Positives, False Negatives, and True Positives.
- **Classification Report:** Per-class Precision, Recall, F1-score, and support summary.

---

## 8. Dataset

- **Domain:** Telecom Customer Churn
- **Target Classes:**
  - `Class 0`: Non-churn
  - `Class 1`: Churn
- **Test-Set Breakdown:**
  - **Total samples:** `1,409`
  - **Non-churn customers (`Class 0`):** `1,035` (`73.46%`)
  - **Churn customers (`Class 1`):** `374` (`26.54%`)

---

## 9. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router v7, Axios, Recharts, Lucide React, Oxlint |
| **Backend** | Python, FastAPI, Uvicorn |
| **Machine Learning** | Scikit-learn, XGBoost, CatBoost, LightGBM |
| **Data Processing** | Pandas, NumPy |
| **Communication** | REST APIs (HTTP/HTTPS), WebSockets (`ws://` / `wss://`) |
| **Deployment** | Vercel (Frontend), AWS EC2 `t3.small` Ubuntu (Backend), Caddy, Let's Encrypt SSL, `systemd` |

---

## 10. Application Features

- **Interactive ML Dashboard (`/`):** Pipeline stage overview, quick-start actions, and key evaluation summaries.
- **Model Training Execution (`/training`):** Launch training jobs with confirmation modals, `2.5s` status polling, and stage progress indicators.
- **Ensemble Evaluation (`/ensemble`):** Trigger Soft Voting & Stacking evaluation runs, verify artifact readiness, and inspect side-by-side ensemble metrics and confusion matrices.
- **Performance Visualization (`/metrics`):** Interactive Recharts bar comparisons, radar charts, and confusion matrices for Soft Voting and Stacking models.
- **Real-Time Training Logs (`/logs`):** Live WebSocket log streaming (`/ws/logs`) paired with REST history (`/api/logs`), automatic reconnection, severity filtering, search, line wrapping, and auto-scroll.
- **Backend Health Monitoring:** Periodic health checks (`GET /api/health`) and refresh controls.
- **Session Cancellation & Reset:** Global **Close Session** button in the top navbar and Settings page (`POST /api/session/close`) to abort running training jobs, clear server artifacts/logs, and reset frontend state—plus automatic `beforeunload` warning and `pagehide` `sendBeacon` cleanup on browser tab close.

---

## 11. Deployment Architecture

```mermaid
flowchart TB
    User["Browser Client"] -->|HTTPS / REST| Vercel["Vercel (React + Vite Frontend)"]
    User -->|HTTPS REST + WSS WebSockets| Caddy["Caddy Reverse Proxy (Let's Encrypt SSL)"]
    subgraph EC2["AWS EC2 t3.small (Ubuntu)"]
        Caddy -->|Reverse Proxy| Uvicorn["FastAPI + Uvicorn (managed by systemd)"]
        Uvicorn --> ML["ML Pipeline (Scikit-learn, XGBoost, CatBoost, LightGBM)"]
    end
```

### Frontend–Backend Communication
- The frontend is hosted on **Vercel** and resolves its backend endpoint from `NEXT_PUBLIC_API_URL` (or `VITE_API_URL` / `VITE_API_BASE_URL`) via `frontend/src/lib/config.js`.
- REST requests go through Axios (`frontend/src/api/axios.js`) over HTTPS to **Caddy**, which terminates **Let's Encrypt** TLS and proxies traffic to **FastAPI + Uvicorn** managed by **systemd** on an **AWS EC2 `t3.small`** Ubuntu instance.
- Live log streaming automatically upgrades `https://` → `wss://` (`WS_BASE_URL`) in `frontend/src/lib/config.js` to prevent mixed-content blocks in production.

---

## 12. Frontend Repository Structure & API Routes

```text
customer-churn-engine-frontend-migration/
└── frontend/
    ├── public/
    │   ├── logo.jpg                 # MEOW project logo & favicon
    │   ├── animation.webp
    │   ├── favicon.svg
    │   ├── icons.svg
    │   └── profile.jpg
    ├── src/
    │   ├── api/
    │   │   ├── axios.js             # Axios client & extractApiError
    │   │   ├── ensemble.js          # /api/ensemble/*
    │   │   ├── health.js            # /api/health
    │   │   ├── logs.js              # /api/logs & /ws/logs
    │   │   ├── metrics.js           # /api/metrics
    │   │   ├── session.js           # /api/session/close & sendBeacon cleanup
    │   │   └── training.js          # /api/training/*
    │   ├── components/              # Navbar, Sidebar, ConfirmationModal, charts/, etc.
    │   ├── hooks/                   # useBackendHealth, useLogStream, usePolling, useTheme
    │   ├── layouts/                 # DashboardLayout (session lifecycle & modals)
    │   ├── lib/
    │   │   └── config.js            # Centralized API_BASE_URL & WS_BASE_URL
    │   ├── pages/                   # Dashboard, Training, Ensemble, Metrics, Logs, Settings, Developer
    │   └── utils/                   # formatters.js
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js               # Includes envPrefix: ['VITE_', 'NEXT_PUBLIC_']
```

### API Endpoints Consumed

| Protocol / Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Backend health check |
| `POST` | `/api/training/start` | Start model training |
| `GET` | `/api/training/status` | Poll training status |
| `POST` | `/api/ensemble/start` | Start ensemble evaluation |
| `GET` | `/api/ensemble/status` | Poll ensemble status |
| `GET` | `/api/ensemble/artifacts` | Check trained artifact availability |
| `GET` | `/api/metrics` | Retrieve evaluation metrics & confusion matrices |
| `GET` | `/api/logs?limit=N` | Fetch recent log lines |
| `WS` | `/ws/logs` | Stream live execution logs |
| `POST` | `/api/session/close` | Stop active jobs, clear artifacts/logs, and reset to idle |

---

## Installation & Setup

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- A running instance of the MEOW FastAPI backend

### 1. Configure Environment Variables

Create `frontend/.env` from `frontend/.env.example`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
VITE_API_BASE_URL=http://127.0.0.1:8000
```

> `frontend/vite.config.js` sets `envPrefix: ['VITE_', 'NEXT_PUBLIC_']`. Resolution priority in `frontend/src/lib/config.js` is `NEXT_PUBLIC_API_URL` → `VITE_API_URL` → `VITE_API_BASE_URL` → `http://127.0.0.1:8000`.

### 2. Install & Run Locally

```bash
cd frontend
npm install
npm run dev
```

The development server runs at `http://127.0.0.1:5173`.

### 3. Lint & Production Build

```bash
cd frontend
npm run lint
npm run build
npm run preview
```

### 4. Vercel Deployment
- Set **Root Directory** to `frontend`.
- Set **Build Command** to `npm run build` and **Output Directory** to `dist`.
- Add `NEXT_PUBLIC_API_URL` in Vercel Environment Variables pointing to your HTTPS backend URL (e.g., `https://3.24.215.152.sslip.io`).

---

## Future Improvements

- **Strict Pipeline Isolation for Preprocessing:** Ensure all imputation, encoding, and scaling steps are encapsulated inside `scikit-learn` `Pipeline` / `ColumnTransformer` objects fit exclusively on training folds to eliminate any preprocessing leakage.
- **Stacking Metric Persistence & Comparison:** Surface full out-of-sample Stacking Classifier metrics alongside Soft Voting in the evaluation API and comparison charts.
- **Threshold Optimization & Calibration:** Add precision-recall threshold tuning and probability calibration curves (e.g., Platt scaling / isotonic regression) for cost-sensitive churn decisions.
- **Customer-Level Inference Endpoint:** Introduce a dedicated prediction endpoint and interactive inference form in the frontend once experimentation workflows are finalized.
- **Bundle Code Splitting:** Split vendor charting/router chunks in Vite to reduce initial bundle size.
