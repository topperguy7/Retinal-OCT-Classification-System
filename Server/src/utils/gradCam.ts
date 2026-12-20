import sharp from 'sharp'

function applyColorMap(v:number): [number, number, number]{
  const r = Math.min(255, Math.max(0, Math.round(255 * Math.min(4 * v - 1.5, -4 * v + 4.5))));
  const g = Math.min(255, Math.max(0, Math.round(255 * Math.min(4 * v - 0.5, -4 * v + 3.5))));
  const b = Math.min(255, Math.max(0, Math.round(255 * Math.min(4 * v + 0.5, -4 * v + 2.5))));
  return [r, g, b];
};

export default async function gradCam(convFeaturesData: Float32Array | number[], weights: number[][], classIdx: number): Promise<string> {
  const cam7x7 = new Float32Array(49);
  let maxVal = 0;

  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 7; x++) {
      let sum = 0;
      const offset = (y * 7 + x) * 1280;
      for (let c = 0; c < 1280; c++) {
        sum += convFeaturesData[offset + c] * weights[c][classIdx];
      }
      const reluVal = Math.max(0, sum);
      cam7x7[y * 7 + x] = reluVal;
      if (reluVal > maxVal) maxVal = reluVal;
    }
  }

  const rgb7x7 = Buffer.alloc(7 * 7 * 3);
  for (let i = 0; i < 49; i++) {
    const norm = maxVal > 0 ? cam7x7[i] / maxVal : 0;
    const [r, g, b] = applyColorMap(norm);
    rgb7x7[i * 3] = r;
    rgb7x7[i * 3 + 1] = g;
    rgb7x7[i * 3 + 2] = b;
  }

  const heatmapBuffer = await sharp(rgb7x7, {
    raw: { width: 7, height: 7, channels: 3 },
  })
    .resize(224, 224, { kernel: sharp.kernel.cubic })
    .png()
    .toBuffer();

  return `data:image/png;base64,${heatmapBuffer.toString('base64')}`;
};