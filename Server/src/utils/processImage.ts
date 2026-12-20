import sharp from 'sharp'
import * as ort from 'onnxruntime-node'

function isGrayscale(rgbData: Buffer, threshold: number = 15): boolean {
  let colorDiffSum = 0;
  const pixelCount = rgbData.length / 3;

  for (let i = 0; i < rgbData.length; i += 3) {
    const r = rgbData[i] ?? 0;
    const g = rgbData[i + 1] ?? 0;
    const b = rgbData[i + 2] ?? 0;
    colorDiffSum += Math.abs(r - g) + Math.abs(g - b) + Math.abs(r - b);
  }

  const avgColorDiff = colorDiffSum / (pixelCount * 3);
  return avgColorDiff <= threshold;
}

export default async function processImage(imageBuffer: Buffer): Promise<ort.Tensor>{
  const { data } = await sharp(imageBuffer)
  .resize(224, 224, {fit : "fill"})
  .toColorspace('srgb')
  .removeAlpha()
  .raw()
  .toBuffer({resolveWithObject: true});

  if(!isGrayscale(data)){
    const err = new Error(
      "Uploaded image appears to be a color photo. Please upload a grayscale retinal OCT scan."
    )as Error & { statusCode?: number};
    err.statusCode = 400;
    throw err;
  }

  const float32Data = new Float32Array(224 * 224 * 3);
  for(let i:number=0; i < data.length; i++){
    float32Data[i] = data[i];
  }

  return new ort.Tensor("float32", float32Data, [1, 224, 224, 3]);
}