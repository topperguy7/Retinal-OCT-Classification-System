import { useEffect, useState, type ChangeEvent } from "react";
import GradCamViewer from "./GradCamViewer";
import CheckIsGrayscale from "./ChesIsGrayscale";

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
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!image) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(image);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  const handleImageClick = async(e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImage(file);
    setresult(null);
    setIsModalOpen(false);
    setIsGradCamModalOpen(false);

    const grayScale = await CheckIsGrayscale(file);
    if(!grayScale){
      setError(
        "Uploaded image appears to be a color photo. Please upload a grayscale retinal OCT scan."
      )
    } else{
      setError(null);
    }
  };

  const handleResult = async () => {
    if (!image) return;

    try {
      const formData = new FormData();
      formData.append("image", image);

      const res = await fetch("https://retinal-oct-classification-system.onrender.com/api/predict", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorText = await res.json();
        const message = errorText?.error || `Request Failed:${res.status}`;
        setError(message);

        console.error("Server Error Details:", message);
        return;
      }

      setError(null);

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
          <div className="flex flex-col items-center gap-2 lg:gap-2">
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

              {!result && !error &&(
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

      {error && 
        <div className="max-w-lg mx-auto mt-6 text-center bg-rose-50 border border-rose-200 text-rose-700 px-5 py-3 rounded-xl text-sm lg:text-base font-medium shadow-sm">{error}
        </div>}

      {result &&
        (() => {
          const confidencePercent = (Number(result.confidence) * 100).toFixed(2);
          const urgencyLower = (result.triageUrgency || "").toLowerCase();
          const isLow = urgencyLower.includes("low");
          const isHigh =
            urgencyLower.includes("high") ||
            urgencyLower.includes("urgent") ||
            urgencyLower.includes("critical");

          const urgencyTheme = isHigh
            ? {
                bg: "bg-rose-50 border-rose-200",
                text: "text-rose-900",
                label: "text-rose-700",
                dot: "bg-rose-500",
                ring: "text-rose-500",
                percentText: "text-rose-600",
                badge: "bg-rose-50 text-rose-700 border-rose-200",
              }
            : isLow
            ? {
                bg: "bg-emerald-50 border-emerald-200",
                text: "text-slate-900",
                label: "text-emerald-700",
                dot: "bg-emerald-500",
                ring: "text-emerald-500",
                percentText: "text-emerald-600",
                badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
              }
            : {
                bg: "bg-amber-50 border-amber-200",
                text: "text-slate-900",
                label: "text-amber-700",
                dot: "bg-amber-500",
                ring: "text-amber-500",
                percentText: "text-amber-600",
                badge: "bg-amber-50 text-amber-700 border-amber-200",
              };

          return (
            <div className="flex flex-col lg:max-w-4xl m-auto gap-4 mt-10">
              <div className="p-6 bg-slate-50/80 border border-slate-200 rounded-3xl shadow-sm">
                <div className="mb-5">
                  <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                    Results
                  </h1>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                    <span>Retinal OCT Analysis</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                      <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                      Analysis Complete
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <svg
                          className={`w-4 h-4 ${urgencyTheme.label}`}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                          />
                        </svg>
                        Predicted Class
                      </div>
                      <h2 className="text-2xl lg:text-3xl font-bold text-slate-900 mt-4">
                        {result.fullName}
                      </h2>
                    </div>

                    <div className="mt-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border ${urgencyTheme.badge}`}
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        {isLow
                          ? "Normal / Within Normal Limits"
                          : "Review Recommended"}
                      </span>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col items-center justify-center text-center">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 self-start">
                      Confidence Score
                    </p>
                    <div className="relative w-28 h-28">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                        <path
                          className="text-slate-100"
                          strokeWidth="3.5"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path
                          className={urgencyTheme.ring}
                          strokeWidth="3.5"
                          strokeDasharray={`${confidencePercent}, 100`}
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span
                          className={`text-xl font-bold ${urgencyTheme.percentText}`}
                        >
                          {confidencePercent}%
                        </span>
                        <span className="text-[10px] font-medium text-slate-500">
                          {Number(confidencePercent) >= 85
                            ? "High Confidence"
                            : "Moderate"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`rounded-2xl border p-6 flex flex-col justify-between shadow-sm ${urgencyTheme.bg}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                        <svg
                          className={`w-4 h-4 ${urgencyTheme.label}`}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                          />
                        </svg>
                        Triage Urgency
                      </div>
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${urgencyTheme.dot}`}
                      ></span>
                    </div>
                    <div className="mt-6">
                      <p className={`text-xl lg:text-2xl font-bold ${urgencyTheme.text}`}>
                        {result.triageUrgency}
                      </p>
                    </div>
                  </div>

                  <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-center">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      <svg
                        className="w-4 h-4 text-slate-400"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      Clinical Summary
                    </div>
                    <p className="text-sm lg:text-base text-slate-700 leading-relaxed">
                      {result.summary}
                    </p>
                  </div>
                </div>
              </div>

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
          );
        })()}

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