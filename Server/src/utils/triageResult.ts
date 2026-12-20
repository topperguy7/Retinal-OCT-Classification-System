const Classes = ["CNV", "DME", "Drusen", "Normal"] as const;

export type RetinalClass = (typeof Classes)[number];

interface Clinical_Templates_type {
  fullName: string;
  triageUrgency: string;
  summary: string;
};

const Clinical_Templates: Record<RetinalClass, Clinical_Templates_type> = {
  CNV: {
    fullName: "Choroidal Neovascularization (CNV)",
    triageUrgency: "High / Urgent Referral",
    summary: "Abnormal neovascular membrane growth and subretinal fluid detected in the highlighted macular region. Immediate ophthalmologist evaluation is recommended."
  },

  DME: {
    fullName: "Diabetic Macular Edema (DME)",
    triageUrgency: "Moderate-to-High / Prompt Evaluation",
    summary: "Intraretinal fluid accumulation and macular thickening highlighted on the OCT cross-section. Prompt follow-up with a retina specialist is advised."
  },

  Drusen: {
    fullName: "Drusen (Early / Intermediate AMD)",
    triageUrgency: "Routine / Monitor",
    summary: "Subretinal extracellular deposits detected along the retinal pigment epithelium (RPE). Periodic OCT monitoring is recommended."
  },

  Normal: {
    fullName: "Normal Retinal Architecture",
    triageUrgency: "Low / No Immediate Urgency",
    summary: "Intact foveal contour and healthy retinal layers with no significant pathological hotspots detected."
  }
};

export interface Triage_Result_type{
  predictedClass: RetinalClass;
  fullName: string;
  confidence: number;
  probabilities: Record<RetinalClass, number>;
  triageUrgency: string;
  summary: string;
  classIdx: number;
};

export default function triageResult(probs: number[] | Float32Array, lowConfidenceThreshold: number = 0.6): Triage_Result_type{
  const probsArray = Array.from(probs);
  const maxIdx = probsArray.indexOf(Math.max(...probsArray));
  const label = Classes[maxIdx] as RetinalClass;
  const confidence = probsArray[maxIdx] ?? 0;
  const template = Clinical_Templates[label];

  const isLowConfidence = confidence < lowConfidenceThreshold;

  return {
    predictedClass: label,
    fullName: template.fullName,
    confidence: Number(confidence.toFixed(4)),
    probabilities: {
      CNV: Number((probsArray[0] ?? 0).toFixed(4)),
      DME: Number((probsArray[1] ?? 0).toFixed(4)),
      Drusen: Number((probsArray[2] ?? 0).toFixed(4)),
      Normal: Number((probsArray[3] ?? 0).toFixed(4)),
    },
    triageUrgency: isLowConfidence
      ? 'Inconclusive – Manual Specialist Review Recommended'
      : template.triageUrgency,
    summary: isLowConfidence
      ? `Low model confidence (${(confidence * 100).toFixed(1)}%). Please have an ophthalmologist manually review this OCT scan.`
      : template.summary,
    classIdx: maxIdx,
  };
} 