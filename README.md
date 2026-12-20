# Retinal OCT Classification System

A zero-login, browser-based web application for 4-class retinal Optical Coherence Tomography (OCT) scan classification with real-time CPU inference, Grad-CAM visual explainability, and automated clinical triage guidance.

> **Status:** Mid-Term Development (System design, dataset preprocessing, and MobileNetV2 baseline complete; ONNX Runtime integration and full React/Node.js TypeScript UI integration in progress).

---

## Key Features

- **Zero-Login Access:** Instant drag-and-drop or file-picker upload for JPEG/PNG OCT scans (up to 10 MB) with no account setup required.
- **4-Class Disease Detection:** Classifies macular OCT scans into **CNV** (Choroidal Neovascularization), **DME** (Diabetic Macular Edema), **Drusen**, or **Normal**.
- **Zero-Python Web Inference:** Runs the exported MobileNetV2 model (`eye_disease_model.onnx`, ~14 MB) directly inside Node.js via `onnxruntime-node`—no separate Python microservice or GPU server required.
- **Grad-CAM Visual Explainability:** Dual-output ONNX inference highlights the exact retinal layers driving each prediction via an interactive heatmap overlay.
- **Automated Clinical Triage:** Maps model predictions and confidence scores into clear urgency tiers and plain-English clinical notes using validated templates.
- **End-to-End Type Safety:** Built with **TypeScript** across both the React (Vite) frontend and the Node.js/Express backend for reliable API contracts and maintainability.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React + TypeScript (Vite, drag-and-drop UI, results dashboard, Grad-CAM overlay) |
| **Backend API** | Node.js / Express + TypeScript |
| **Image Preprocessing** | Sharp (`224 × 224 × 3` resize & `[-1, 1]` Float32 normalization) |
| **Model & Runtime** | MobileNetV2 (Keras → `tf2onnx` Opset 15) executed with `onnxruntime-node` |
| **Explainability** | Dual-output Class Activation Mapping (Grad-CAM equivalent) |

---

## Architecture & Workflow

```text
OCT Scan (JPEG/PNG)
│
▼
React + TypeScript Frontend ──── POST /api/predict ────▶ Express (TypeScript) API & Validation
│
▼
Sharp Resize (224×224×3)
& Normalize [-1, 1] Float32
│
▼
ONNX Runtime (onnxruntime-node)
├── Probabilities (1×4)
└── Feature Maps (1×7×7×1280)
│
┌───────────────────┴───────────────────┐
▼                                       ▼
Grad-CAM Heatmap Generator              Triage & English Mapper
(Weighted sum + ReLU + RGB)             (Class → Urgency & Text)
│                                       │
└───────────────────┬───────────────────┘
▼
JSON Response (<100 ms target)
Rendered in React Results UI
```

---

## Triage Urgency Mapping

| Predicted Class | Triage Urgency | Clinical Action |
| :--- | :--- | :--- |
| **CNV** | High / Urgent | Immediate ophthalmologist referral |
| **DME** | Moderate-to-High | Prompt specialist evaluation |
| **Drusen** | Routine / Monitor | Scheduled follow-up and periodic OCT monitoring |
| **Normal** | Low / No Urgency | Routine annual eye checkup |

*Predictions below a defined confidence threshold can be flagged for manual specialist review.*

---

## Model Performance (Benchmark Summary)

| Metric | Value |
| :--- | :--- |
| **Architecture** | MobileNetV2 (~3.4M params, ~0.30 GFLOPs) |
| **Model Size (ONNX)** | ~14 MB |
| **Validation Accuracy** | ~92.03% (preliminary Colab prototype on Kermany OCT dataset) |
| **Target CPU Latency** | < 100 ms per scan on standard Node.js runtime |

---

## Project Structure

```text
retinal-oct-classifier/
├── Client/                     # React + TypeScript frontend (Vite)
│   ├── public/
│   ├── src/
│   │   ├── assets/             # Static assets & images
│   │   ├── components/         # Reusable UI components
│   │   ├── App.tsx             # Main application component
│   │   ├── index.css           # Global styles
│   │   └── main.tsx            # Entry point
│   └── package.json
├── Server/                     # Node.js / Express + TypeScript backend
│   ├── src/
│   │   ├── controllers/        # Request handlers
│   │   ├── models/             # ONNX model & weights
│   │   ├── routes/             # API endpoints
│   │   ├── utils/              # Preprocessing, Grad-CAM & triage helpers
│   │   ├── app.ts              # Express app configuration
│   │   └── server.ts           # Server entry point
│   ├── .env.example            # Environment variable template (optional)
│   └── package.json
└── README.md
```

---

Local Setup
Prerequisites

- Node.js (v18+ recommended)
- npm

1. Clone the repository

       git clone [https://github.com/](https://github.com/)<your-username>/retinal-oct-classifier.git
       cd retinal-oct-classifier

2. Install & start the backend

       cd server
       npm install
       npm start

3. Install & start the frontend

       cd ../client
       npm install
       npm run dev

Open the local URL shown in your terminal (e.g., http://localhost:5173) and drag-and-drop a retinal OCT scan to run classification.

---

API Reference
POST /api/predict

Accepts multipart/form-data with an image field (JPEG or PNG, max 10 MB).

Sample Response:

    {
    "predictedClass": "CNV",
    "confidence": 0.962,
    "probabilities": {
      "CNV": 0.962,
      "DME": 0.021,
      "Drusen": 0.011,
      "Normal": 0.006
    },
    "triageUrgency": "Urgent Ophthalmologist Referral",
    "summary": "Abnormal neovascular membrane growth and subretinal fluid detected...",
    "inferenceTimeMs": 74,
    "gradCamBase64": "data:image/png;base64,..."
    }

---

## Roadmap

- [x] Literature survey & problem definition
- [x] System architecture, UML diagrams & DFDs
- [x] Dataset preprocessing (Kermany OCT) & MobileNetV2 baseline training
- [ ] Export dual-output eye_disease_model.onnx & classifier_weights.json
- [ ] Finalize React UI, Express API & Grad-CAM overlay integration
- [ ] End-to-end testing & latency benchmarking
- [ ] (Future) INT8 quantization (~3.5 MB), batch uploads, and onnxruntime-web offline inference

---

## References

- D. S. Kermany et al., "Identifying Medical Diagnoses and Treatable Diseases by Image-Based Deep Learning," Cell, vol. 172, no. 5, pp. 1122–1131, 2018.
- T. Tsuji et al., "Classification of Optical Coherence Tomography Images Using a Capsule Network," BMC Ophthalmology, vol. 20, no. 114, 2020.
- J. Kim and L. Tran, "Retinal Disease Classification from OCT Images Using Deep Learning Algorithms," IEEE CIBCB, pp. 1–6, 2021.
- H. Cui et al., "Octascope: A Lightweight Pre-Trained Model for Optical Coherence Tomography," IEEE Access, vol. 13, pp. 138005–138019, 2025.
- M. Sandler et al., "MobileNetV2: Inverted Residuals and Linear Bottlenecks," IEEE/CVF CVPR, 2018.
- R. R. Selvaraju et al., "Grad-CAM: Visual Explanations from Deep Networks via Gradient-based Localization," IJCV, 2020.

---

Disclaimer

This project is developed for academic and research purposes only. It is not a certified medical device and should not replace professional ophthalmological diagnosis or clinical judgment.
