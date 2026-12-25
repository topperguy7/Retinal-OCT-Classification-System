import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import * as ort from 'onnxruntime-node';
import predictRouter from './routes/predict.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app:Express = express();

const corsOption: cors.CorsOptions = {
  origin: process.env.CLIENT_URL || '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
};

app.use(cors(corsOption))
app.use(express.json());

app.get('/api/health', (_req: Request, res: Response): void => {
  res.json({status: "ok", modelLoaded: Boolean(app.locals.session) });
});

app.use('/api', predictRouter);

export async function loadModel():Promise<void>{
  const ModelPath = path.join(process.cwd(), 'src', 'models', 'eye_disease_model.onnx');
  const weightsPath = path.join(process.cwd(), 'src', 'models', 'classifier_weights.json');

  console.log('Loading ONNX mdoel from', ModelPath);
  const session = await ort.InferenceSession.create(ModelPath);
  app.locals.session = session;
  console.log("ONNX inputs:", session.inputNames, "| outputs:", session.outputNames);

  if(fs.existsSync(weightsPath)) {
    const parsed = JSON.parse(fs.readFileSync(weightsPath, 'utf8')) as {
      weights: number[][];
    };
    app.locals.classifierWeights = parsed.weights;
    console.log('Loaded classifier_weights.json for Grad-CAM.');
  } else {
    console.warn('classifier_weights.json not found — running without Grad-CAM.');
  };
}

export default app;