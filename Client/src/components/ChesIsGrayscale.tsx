export default async function checkIsGrayscale(
  file: File,
  threshold = 15
): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const size = 224;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        URL.revokeObjectURL(url);
        resolve(true); // fallback: let backend handle it
        return;
      }

      ctx.drawImage(img, 0, 0, size, size);
      const { data } = ctx.getImageData(0, 0, size, size);
      URL.revokeObjectURL(url);

      let colorDiffSum = 0;
      const pixelCount = data.length / 4; // RGBA

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i] ?? 0;
        const g = data[i + 1] ?? 0;
        const b = data[i + 2] ?? 0;
        colorDiffSum += Math.abs(r - g) + Math.abs(g - b) + Math.abs(r - b);
      }

      const avgColorDiff = colorDiffSum / (pixelCount * 3);
      resolve(avgColorDiff <= threshold);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(true);
    };

    img.src = url;
  });
}