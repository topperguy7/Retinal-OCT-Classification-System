import { useEffect, useState, type ChangeEvent } from "react";
import GradCamViewer from "./GradCamViewer";

type predictionResult = {
  fullName: string;
  confidence: string | number;
  triageUrgency: string;
  summary: string;
  gradCamBase64: string | null;
};

export default function Body() {
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setresult] = useState<predictionResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGradCamModalOpen, setIsGradCamModalOpen] = useState(false);

  useEffect(() => {
    if (!image) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(image);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  const handleImageClick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImage(file);
    setresult(null);
    setIsModalOpen(false);
    setIsGradCamModalOpen(false);
  };

  const handleResult = async () => {
    if (!image) return;

    try {
      const formData = new FormData();
      formData.append("image", image);

      const res = await fetch("http://localhost:3000/api/predict", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error("Server Error Details:", errorText);
        throw new Error(`Request Failed: ${res.status}`);
      }

      const data: predictionResult = await res.json();
      setresult(data);
    } catch (error) {
      console.error("prediction Error:", error);
    }
  };

  return (
    <div className="px-4 pb-16">
      <div className="mt-24 lg:mt-40 flex flex-col items-center gap-8">
        <h1 className="text-2xl lg:text-4xl font-semibold text-center">
          Get your OCT scan results with Incredible Accuracy
        </h1>

        <label className="text-xl lg:text-3xl font-semibold bg-green-300 p-5 lg:p-6 shadow-xl border-2 rounded-xl cursor-pointer hover:bg-blue-400 active:scale-95 transition-all ease-in-out duration-200">
          Select png/jpeg image
          <input
            type="file"
            onChange={handleImageClick}
            accept="image/png, image/jpeg"
            className="hidden"
          />
        </label>

        {image && (
          <div className="flex flex-col items-center gap-3 lg:gap-4">
            <h1 className="text-base lg:text-2xl text-center">
              selected file: <span className="text-blue-600">{image.name}</span>
            </h1>

            <div className="flex flex-wrap justify-center gap-3">
              {previewUrl && (
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="text-sm lg:text-xl px-4 py-2 lg:px-5 lg:py-3 bg-white font-semibold shadow-lg border-2 rounded-xl cursor-pointer hover:bg-gray-100 active:scale-95 transition-all ease-in-out duration-200"
                >
                  Preview Image
                </button>
              )}

              {!result && (
                <button
                  type="button"
                  onClick={handleResult}
                  className="text-sm lg:text-xl px-4 py-2 lg:px-5 lg:py-3 bg-green-300 font-semibold shadow-lg border-2 rounded-xl cursor-pointer hover:bg-blue-400 active:scale-95 transition-all ease-in-out duration-200"
                >
                  get Result
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Results Section */}
      {result && (
        <div className="flex flex-col items-center gap-4 mt-10">
          <h1 className="text-xl lg:text-4xl font-bold">Results :</h1>

          <div className="flex flex-col items-center text-center gap-2 max-w-2xl">
            <h1 className="text-lg lg:text-2xl font-semibold">
              PredictedClass:{" "}
              <span className="text-green-700">{result.fullName}</span>
            </h1>
            <h1 className="text-lg lg:text-2xl font-semibold">
              Probability:{" "}
              <span className="text-green-700">
                {(Number(result.confidence) * 100).toFixed(2)}%
              </span>
            </h1>
            <h1 className="text-lg lg:text-2xl font-semibold">
              triage Urgency:{" "}
              <span className="text-green-700">{result.triageUrgency}</span>
            </h1>
            <h1 className="text-lg lg:text-2xl font-semibold">
              summary: <span className="text-green-700">{result.summary}</span>
            </h1>
          </div>

          {/* Only View Grad-CAM Button Appears in Results */}
          {previewUrl && (
            <button
              type="button"
              onClick={() => setIsGradCamModalOpen(true)}
              className="mt-2 text-sm lg:text-xl px-5 py-2.5 lg:px-6 lg:py-3 bg-blue-500 text-white font-semibold shadow-lg border-2 border-black rounded-xl cursor-pointer hover:bg-blue-600 active:scale-95 transition-all ease-in-out duration-200"
            >
              View Grad-CAM
            </button>
          )}
        </div>
      )}

      {/* Raw Image Preview Modal */}
      {isModalOpen && previewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 lg:p-8 backdrop-blur-sm"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="relative w-full max-w-sm lg:max-w-3xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border-2 p-4 lg:p-6 flex flex-col gap-4 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b pb-3">
              <h2 className="text-base lg:text-2xl font-bold text-gray-800 truncate">
                {image?.name || "OCT Scan Preview"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-3 py-1 lg:px-4 lg:py-1.5 text-sm lg:text-base font-semibold bg-red-100 text-red-700 rounded-lg hover:bg-red-200 cursor-pointer shrink-0"
              >
                Close ✕
              </button>
            </div>

            <div className="flex items-center justify-center bg-black rounded-xl overflow-hidden max-h-[65vh] lg:max-h-[72vh]">
              <img
                src={previewUrl}
                alt="Full OCT Scan Preview"
                className="w-full h-full max-h-[65vh] lg:max-h-[72vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Grad-CAM Modal */}
      {isGradCamModalOpen && previewUrl && result && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 lg:p-8 backdrop-blur-sm"
          onClick={() => setIsGradCamModalOpen(false)}
        >
          <div
            className="relative w-full max-w-sm lg:max-w-4xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border-2 p-4 lg:p-6 flex flex-col items-center gap-4 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between gap-4 border-b pb-3">
              <h2 className="text-base lg:text-2xl font-bold text-gray-800 truncate">
                Grad-CAM Analysis — {result.fullName}
              </h2>
              <button
                type="button"
                onClick={() => setIsGradCamModalOpen(false)}
                className="px-3 py-1 lg:px-4 lg:py-1.5 text-sm lg:text-base font-semibold bg-red-100 text-red-700 rounded-lg hover:bg-red-200 cursor-pointer shrink-0"
              >
                Close ✕
              </button>
            </div>

            <GradCamViewer
              originalImageUrl={previewUrl}
              gradCamBase64={result.gradCamBase64}
              predictedClass={result.fullName}
            />
          </div>
        </div>
      )}
    </div>
  );
}