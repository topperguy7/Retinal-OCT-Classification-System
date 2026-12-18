# Retinal OCT Classification System

A zero-login, browser-based web application for 4-class retinal Optical Coherence Tomography (OCT) scan classification with real-time CPU inference, Grad-CAM visual explainability, and automated clinical triage guidance.

> **Status:** Mid-Term Development (System design, dataset preprocessing, and MobileNetV2 baseline complete; ONNX Runtime integration and full React/Node.js UI integration in progress).

---

## Key Features

- **Zero-Login Access:** Instant drag-and-drop or file-picker upload for JPEG/PNG OCT scans (up to 10 MB) with no account setup required.
- **4-Class Disease Detection:** Classifies macular OCT scans into **CNV** (Choroidal Neovascularization), **DME** (Diabetic Macular Edema), **Drusen**, or **Normal**.
- **Zero-Python Web Inference:** Runs the exported MobileNetV2 model (`eye_disease_model.onnx`, ~14 MB) directly inside Node.js via `onnxruntime-node`—no separate Python microservice or GPU server required.
- **Grad-CAM Visual Explainability:** Dual-output ONNX inference highlights the exact retinal layers driving each prediction via an interactive heatmap overlay.
- **Automated Clinical Triage:** Maps model predictions and confidence scores into clear urgency tiers and plain-English clinical notes using validated templates.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React (Drag-and-drop UI, results dashboard, Grad-CAM overlay) |
| **Backend API** | Node.js / Express |
| **Image Preprocessing** | Sharp (`224 × 224 × 3` resize & `[-1, 1]` Float32 normalization) |
| **Model & Runtime** | MobileNetV2 (Keras → `tf2onnx` Opset 15) executed with `onnxruntime-node` |
| **Explainability** | Dual-output Class Activation Mapping (Grad-CAM equivalent) |

---

## Architecture & Workflow

OCT Scan (JPEG/PNG)<br>
│<br>
▼<br>
React Frontend  ──── POST /api/predict ────▶  Express API & Validation<br>
│<br>
▼<br>
Sharp Resize (224×224×3)<br>
& Normalize [-1, 1] Float32<br>
│<br>
▼<br>
ONNX Runtime (onnxruntime-node)<br>
├── Probabilities (1×4)<br>
└── Feature Maps (1×7×7×1280)<br>
│<br>
┌───────────────────┴───────────────────┐<br>
▼                                       ▼<br>
Grad-CAM Heatmap Generator              Triage & English Mapper<br>
(Weighted sum + ReLU + RGB)             (Class → Urgency & Text)<br>
│                                       │<br>
└───────────────────┬───────────────────┘<br>
▼<br>
JSON Response (<100 ms target)<br>
Rendered in React Results U<br>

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
├── client/                     # React frontend (upload UI, heatmap toggle, results)
│   └── src/
├── server/                     # Node.js / Express backend
│   ├── models/
│   │   ├── eye_disease_model.onnx
│   │   └── classifier_weights.json
│   ├── routes/
│   │   └── predict.js          # POST /api/predict endpoint
│   ├── utils/
│   │   ├── preprocess.js       # Sharp resizing & normalization
│   │   ├── gradcam.js          # 7×7×1280 feature map → 224×224 PNG heatmap
│   │   └── triage.js           # Clinical urgency & English summary templates
│   └── server.js
└── README.md
