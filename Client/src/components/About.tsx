export default function About() {
  const conditions = [
    {
      name: "CNV",
      fullName: "Choroidal Neovascularization",
      urgency: "High / Urgent",
      badgeColor: "bg-red-100 text-red-700 border-red-300",
      description:
        "Abnormal blood vessel growth beneath the retina that can leak fluid and cause rapid central vision loss if untreated.",
    },
    {
      name: "DME",
      fullName: "Diabetic Macular Edema",
      urgency: "Moderate-to-High",
      badgeColor: "bg-orange-100 text-orange-700 border-orange-300",
      description:
        "Fluid accumulation and swelling in the macula caused by leaking retinal blood vessels in diabetic retinopathy.",
    },
    {
      name: "Drusen",
      fullName: "Drusen (Early/Intermediate AMD)",
      urgency: "Routine / Monitor",
      badgeColor: "bg-yellow-100 text-yellow-800 border-yellow-300",
      description:
        "Extracellular deposits beneath the retinal pigment epithelium that serve as an early marker for age-related macular degeneration.",
    },
    {
      name: "Normal",
      fullName: "Normal Retinal Architecture",
      urgency: "Low / No Urgency",
      badgeColor: "bg-green-100 text-green-700 border-green-300",
      description:
        "Intact foveal contour and healthy retinal layers with no significant pathological fluid or deposits detected.",
    },
  ];

  const techStack = [
    {
      layer: "Frontend",
      detail: "React, TypeScript & Tailwind CSS (zero-login interface)",
    },
    {
      layer: "Backend API",
      detail: "Node.js & Express with Multer upload validation (JPEG/PNG up to 10 MB)",
    },
    {
      layer: "Image Processing",
      detail: "Sharp — resizes OCT scans to 224×224 RGB and normalizes to Float32 [-1, 1]",
    },
    {
      layer: "AI Inference",
      detail: "MobileNetV2 (~14 MB ONNX) executed directly in Node.js via onnxruntime-node",
    },
    {
      layer: "Explainability",
      detail: "Dual-output Class Activation Mapping (Grad-CAM equivalent) heatmap overlay",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 lg:py-20 flex flex-col gap-12">
      {/* Hero Section */}
      <section className="text-center flex flex-col items-center gap-4">
        <h1 className="text-3xl lg:text-5xl font-bold text-gray-900">
          About This Project
        </h1>
        <p className="text-base lg:text-xl text-gray-700 max-w-3xl leading-relaxed">
          The <span className="font-semibold text-green-700">Retinal OCT Classification System(CLIMRET)</span> is
          a zero-login, browser-based screening tool designed to classify macular Optical Coherence
          Tomography (OCT) scans in real time—combining lightweight deep learning with visual
          explainability and plain-English triage guidance.
        </p>
      </section>

      {/* Why We Built It */}
      <section className="bg-white border-2 rounded-2xl p-6 lg:p-8 shadow-lg grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-xl lg:text-2xl font-bold text-gray-900">
            The Problem
          </h2>
          <p className="text-sm lg:text-base text-gray-700 leading-relaxed">
            Manual interpretation of retinal OCT scans requires specialized ophthalmologists, often
            creating bottlenecks in high-volume clinics and rural screening camps. Many existing AI
            tools also rely on heavy GPU servers or act as opaque &ldquo;black boxes&rdquo; without
            showing clinicians what drove a prediction.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-xl lg:text-2xl font-bold text-green-700">
            Our Solution
          </h2>
          <p className="text-sm lg:text-base text-gray-700 leading-relaxed">
            By deploying a compact <span className="font-semibold">MobileNetV2</span> model (~92.03%
            preliminary validation accuracy, ~14 MB ONNX) inside a pure Node.js backend, the app runs
            fast CPU inference directly on the web with no Python microservice, no login wall, and
            interactive <span className="font-semibold">Grad-CAM heatmaps</span> to highlight the
            exact retinal layers behind every result.
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="text-2xl lg:text-3xl font-bold text-center text-gray-900">
          Supported Retinal Conditions &amp; Triage
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {conditions.map((item) => (
            <div
              key={item.name}
              className="bg-white border-2 rounded-2xl p-5 shadow-md flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg lg:text-xl font-bold text-gray-900">
                    {item.name}
                  </h3>
                  <p className="text-xs lg:text-sm font-medium text-gray-500">
                    {item.fullName}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 text-xs font-semibold border rounded-full whitespace-nowrap ${item.badgeColor}`}
                >
                  {item.urgency}
                </span>
              </div>
              <p className="text-sm lg:text-base text-gray-700 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-green-50 border-2 border-green-300 rounded-2xl p-6 lg:p-8 shadow-md flex flex-col gap-5">
        <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 text-center">
          How It Works Under the Hood
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {techStack.map((tech) => (
            <div
              key={tech.layer}
              className="bg-white border rounded-xl p-4 shadow-sm flex flex-col gap-1"
            >
              <h3 className="text-sm lg:text-base font-bold text-green-700">
                {tech.layer}
              </h3>
              <p className="text-xs lg:text-sm text-gray-700 leading-relaxed">
                {tech.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 lg:p-6 text-center">
        <h2 className="text-base lg:text-lg font-bold text-amber-800 mb-1">
          Academic &amp; Research Disclaimer
        </h2>
        <p className="text-xs lg:text-sm text-amber-900 max-w-3xl mx-auto leading-relaxed">
          This web application is developed for academic and research purposes only. It is not a
          certified medical device and should not replace professional ophthalmological diagnosis,
          clinical judgment, or urgent medical care.
        </p>
      </section>
    </div>
  );
}