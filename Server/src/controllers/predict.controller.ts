import { Request, Response} from 'express';
import * as ort from 'onnxruntime-node';

import processImage from '../utils/processImage.js';
import gradCam from '../utils/gradCam.js';
import triageResult from '../utils/triageResult.js';

export default async function predict(req: Request, res: Response): Promise<void>{
  try{
    if(!req.file){
      res.status(400).json({error: "No image file uploaded."});
      return ;
    }

    const { session, classifierWeights } = req.app.locals as {
      session? : ort.InferenceSession;
      classifierWeights?: number[][];
    };

    if(!session){
      res.status(503).json({error: "ONNX Model is still loading"});
      return;
    }

    const startTime = Date.now();

    const inputTensor = await processImage(req.file.buffer);

    const inputName = session.inputNames[0];

    if(!inputName){
      throw new Error("ONNX Model does not define input name.");
    }

    const results = await session.run({[inputName]: inputTensor});

    const outputNames = session.outputNames;
    const probsOutput = outputNames[0] ? results[outputNames[0]] : undefined;
    if (!probsOutput) {
      throw new Error('ONNX model did not return expected probability output.');
    }
    const probs = Array.from(probsOutput.data as Float32Array);

    const triage = triageResult(probs);

    let gradCamBase64: string | null = null;
    if (outputNames.length > 1 && classifierWeights && outputNames[1]) {
      const convOutput = results[outputNames[1]];
      if (convOutput) {
        gradCamBase64 = await gradCam(
          convOutput.data as Float32Array,
          classifierWeights,
          triage.classIdx
        );
      }
    }

    const inferenceTimeMs = Date.now() - startTime;

    res.status(200).json({
      predictedClass: triage.predictedClass,
      fullName: triage.fullName,
      confidence: triage.confidence,
      probabilities: triage.probabilities,
      triageUrgency: triage.triageUrgency,
      summary: triage.summary,
      inferenceTimeMs,
      gradCamBase64
    });
  } catch (err) {
    console.error('Prediction error:', err);
    const statusCode =
      err instanceof Error && 'statusCode' in err
        ? (err as Error & { statusCode?: number }).statusCode ?? 500
        : 500;
    const message =
      err instanceof Error ? err.message : 'Internal inference error.';
    res.status(statusCode).json({ error: message });
  }
}