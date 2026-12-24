import { useState } from "react";

type GradCamViewerProps = {
  originalImageUrl: string;
  gradCamBase64?: string | null;
  predictedClass: string;
};

export default function GradCamViewer({
  originalImageUrl,
  gradCamBase64,
  predictedClass,
}: GradCamViewerProps) {
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [opacity, setOpacity] = useState(0.5);

  return (
    <div className="flex flex-col items-center gap-4 p-4 border-2 rounded-xl bg-white shadow-lg w-full max-w-md lg:max-w-4xl">

      <div className="relative w-72 lg:w-200 h-72 lg:h-160 rounded-lg overflow-hidden bg-black border">
        <img
          src={originalImageUrl}
          alt="Original Retinal OCT Scan"
          className="w-full h-full object-fill"
        />

        {showHeatmap && gradCamBase64 && (
          <img
            src={gradCamBase64}
            alt={`Grad-CAM attention map for ${predictedClass}`}
            style={{ opacity }}
            className="absolute inset-0 w-full h-full object-fill mix-blend-screen pointer-events-none transition-opacity duration-150"
          />
        )}
      </div>

      {gradCamBase64 ? (
        <div className="w-full flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700">
              Grad-CAM Heatmap
            </span>
            <button
              onClick={() => setShowHeatmap((prev) => !prev)}
              className="lg:text-xl px-3 py-1 text-xs font-semibold bg-green-300 border rounded-lg cursor-pointer hover:bg-blue-400 active:scale-95 transition-all ease-in-out duration-200"
            >
              {showHeatmap ? "Hide Overlay" : "Show Overlay"}
            </button>
          </div>

          {showHeatmap && (
            <div className="flex items-center gap-3">
              <label
                htmlFor="opacity-slider"
                className="text-xs lg:text-xl font-medium text-gray-600 whitespace-nowrap"
              >
                Intensity: {Math.round(opacity * 100)}%
              </label>
              <input
                id="opacity-slider"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={opacity}
                onChange={(e) => setOpacity(parseFloat(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          )}

          <div className="flex flex-col gap-1">
            <div
              className="h-2 lg:h-3 w-full rounded-full"
              style={{
                background:
                  "linear-gradient(to right, #00008b, #0000ff, #00ffff, #00ff00, #ffff00, #ff0000)",
              }}
            />
            <div className="flex justify-between text-[11px] text-gray-500">
              <span className="lg:text-xl">Low Attention</span>
              <span className="lg:text-xl">High Attention</span>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-xs text-amber-600 text-center">
          Grad-CAM heatmap is not available for this response.
        </p>
      )}
    </div>
  );
}