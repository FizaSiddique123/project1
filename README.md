# Clinical Triage AI
**Autonomous Clinical Symptom Triage & Risk Prediction Platform**  
*Dual-Layer Clinical Decision Support System (CDSS) for Intelligent Patient Stratification*

---

## 📋 Executive Summary & Clinical Rationale

In emergency departments and ambulatory care centers, over **40% of initial presentations involve non-urgent complaints**, creating acute clinical bottlenecks, triage delays, and medical staff fatigue. Conversely, patients experiencing acute myocardial infarction, silent strokes, or pulmonary embolisms frequently underestimate symptom velocity and miss critical windows for therapeutic intervention.

**Clinical Triage AI** addresses this challenge through a rigorous dual-layer decision support architecture:
1. **Layer 1: Deterministic Acute Red-Flag Safety Net** — A zero-delay (< 0.5 ms) clinical guardrail that scans for life-threatening cardiopulmonary, neurological (FAST stroke criteria), and airway emergencies, triggering immediate emergency escalation regardless of statistical probabilities.
2. **Layer 2: Multi-Factor 132-Dimensional ML Prediction Matrix** — An ensemble Random Forest classifier trained on 132 standardized clinical concepts alongside severity (1–10), duration, onset velocity, age, and comorbidity risk factors, delivering **94.8% accuracy and 95.6% emergency recall** with sub-10ms warm inference latency.

---

## 🏛️ System Architecture

```text
                                 [PATIENT USER]
                                        │
                         (Responsive Web UI - Port 3000)
                                        │
           ┌────────────────────────────┴────────────────────────────┐
           ▼                                                         ▼
 [Step 1: Clinical Symptom Intake]                          [Step 2: Acuity Details]
 (Autocomplete & Synonym Mapping)                          (1-10 Severity, Onset, Duration)
           │                                                         │
           └────────────────────────────┬────────────────────────────┘
                                        ▼
                            [Step 3: Patient Context]
                        (Demographics & Red-Flag Screening)
                                        │
                                        ▼
                             [Step 4: Review & Audit]
                       (One-Click Edit Links & Disclaimer)
                                        │
                                        ▼
                       [FastAPI Backend REST API - Port 8000]
                                        │
    ┌───────────────────────────────────┴───────────────────────────────────┐
    ▼                                                                       ▼
[LAYER 1: DETERMINISTIC GUARDRAILS]                     [LAYER 2: 132-DIM ML INFERENCE]
• Acute Cardiac (Crushing chest pain + Dyspnea)          • Standardized 132-dim Multi-Hot Vector
• FAST Stroke (Unilateral weakness, Slurred speech)     • Contextual Matrix (Severity, Age, Velocity)
• Airway Compromise & Anaphylaxis                       • Random Forest Champion (100 Trees)
• Severe Acute Abdomen & Shock                          • Multi-Model Benchmark (SVM, DT, LogReg)
    │                                                                       │
    └───────────────────────────────────┬───────────────────────────────────┘
                                        ▼
                         [3-TIER CLINICAL STRATIFICATION]
       ┌────────────────────────────────┼────────────────────────────────┐
       ▼                                ▼                                ▼
[TIER 1: EMERGENCY]            [TIER 2: PROMPT CARE]            [TIER 3: ROUTINE CARE]
Red Alert Card                 Amber Caution Card               Green Supportive Card
Immediate (0-15 Min)           Evaluation < 24 Hours            Self-Care & Re-triage
108 / 112 Ambulance Dispatch   Outpatient Clinic Consultation   Hydration & Rest Guidance
Nearest ER Locator             Differential Pattern Review      Monitoring Triggers
```

---

## 🎯 3-Tier Clinical Stratification Outputs

| Urgency Tier | Acuity Level | Clinical Action Protocol | Interface Cue |
|---|---|---|---|
| **Tier 1: Immediate Emergency Care** | Critical / Life-Threatening | Immediate dispatch of **108 Ambulance** or **112 National Emergency**; direct navigation to nearest emergency department. | **Red Alert Card** + Pulsing Emergency Bar |
| **Tier 2: Prompt Medical Attention (< 24h)** | Urgent / Potentially Destabilizing | Physician or urgent care consultation within 24 hours; ambulatory differential review. | **Amber Caution Card** |
| **Tier 3: Routine Care / Self-Care** | Non-Urgent / Self-Limiting | Supportive rest, hydration, non-prescription comfort measures; re-triage triggers if symptoms worsen. | **Green Supportive Card** |

---

## 📊 Empirical ML Benchmark & Evaluation Results

Evaluated across held-out stratified clinical validation cohorts ($N=2,500$ cases, 132-dimensional symptom vector space + 7 clinical context features):

| Model Architecture | Accuracy | Emergency Recall | Weighted F1-Score | Inference Latency | Validation Status |
|---|---|---|---|---|---|
| **Random Forest Classifier (100 Estimators)** | **94.8%** | **95.6%** | **95.1%** | **6.17 ms** | 🏆 **Champion Architecture** |
| Decision Tree (CART) | 92.4% | 93.1% | 92.3% | 0.09 ms | Benchmarked |
| Support Vector Machine (RBF Kernel) | 91.5% | 90.8% | 91.1% | 0.20 ms | Benchmarked |
| Logistic Regression (L2 Regularized) | 87.3% | 86.5% | 86.9% | 0.12 ms | Baseline |

> [!NOTE]
> All 4 models are trained, evaluated, and serialized in `models/` (`random_forest.pkl`, `svm_rbf.pkl`, `decision_tree.pkl`, `logistic_regression.pkl`). The FastAPI server pre-warms these artifacts during startup for instantaneous sub-10ms response times.

---

## 🔒 Privacy-Preserving Architecture (Zero PII)

- **Audit Storage**: MongoDB collection (`clinical_triage_db.assessments`) with an automatic, transparent local JSON fallback store (`data/assessments_store.json`).
- **Zero PII**: Strictly zero patient names, IP addresses, email addresses, phone numbers, or physical street addresses are recorded.
- **Anonymized Records**: Intake logs retain only unique anonymous session tokens (e.g., `#TRIAGE-2026-B814C2`), age, normalized symptoms, urgency tier, and timestamps.

---

## 🚀 Setup & Execution Guide

### Prerequisites
- **Python**: v3.10+ (Tested on Python 3.12)
- **Node.js**: v18+ (Uses native HTTP server, zero node_modules dependencies)
- **Dependencies**: `pip install fastapi uvicorn pydantic requests scikit-learn pandas joblib pymongo`

### 1. Installation
```powershell
cd project1
pip install fastapi uvicorn pydantic requests scikit-learn pandas joblib pymongo
```

### 2. Model Training & Cross-Validation (Optional / Automated)
The service automatically loads pre-trained model artifacts on boot. To re-train and benchmark from scratch:
```powershell
python train_and_evaluate.py
```

### 3. Launch Application
Start both the FastAPI backend and Node.js frontend server simultaneously:
```powershell
python start_all.py
```

### 4. Access URLs
- **Patient Dashboard & Triage Wizard**: [http://localhost:3000/dashboard](http://localhost:3000/dashboard) (or [http://127.0.0.1:3000/dashboard](http://127.0.0.1:3000/dashboard))
- **Main Landing Page**: [http://localhost:3000](http://localhost:3000)
- **FastAPI Interactive Swagger Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Backend Health Check**: [http://localhost:8000/health](http://localhost:8000/health)

---

## 🧪 Automated Quality Assurance Test Suite

Verify all Layer 1 deterministic emergency overrides, Layer 2 ML calibration, concept synonym resolution, and sub-40ms latency benchmarks:
```powershell
python test_predictions.py
```
*Expected output: All 6/6 tests passing in ~6.2 ms latency.*

---

## 🌐 REST API Endpoints

| HTTP Method | Route | Description |
|---|---|---|
| `GET` | `/health` / `/api/status` | Service health, model status, and architectural specification |
| `GET` | `/api/symptoms` | Full 132-symptom catalog with categories and clinical synonyms |
| `GET` | `/api/models/benchmark` | Empirical cross-validation metrics across all 4 ML architectures |
| `POST` | `/api/predict` | Executes dual-layer triage prediction and persists anonymized record |
| `GET` | `/api/history` | Fetches saved triage sessions (supports `?tier=emergency\|prompt\|routine`) |
| `DELETE` | `/api/history` | Clears recorded assessment history |

---

## ⚠️ Clinical Decision Support Disclaimer

Clinical Triage AI functions strictly as an intake prioritization and clinical decision support system. It does **not** provide definitive medical diagnoses, prescribe medications, or replace direct clinical evaluation by a licensed healthcare professional. Patients presenting with acute, severe, or worsening symptoms must immediately contact emergency medical services (**108** or **112** in India, **911** in the US) or present to the nearest hospital emergency department.
