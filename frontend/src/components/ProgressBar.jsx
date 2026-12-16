const STEP_TITLES = {
  1: "Upload & validate photo",
  2: "Skin questionnaire",
  3: "Running local analysis",
  4: "Your skincare plan",
};

export default function ProgressBar({ step }) {
  const pct = `${step * 25}%`;
  return (
    <>
      <div className="progress-header">
        <div>
          <p className="eyebrow">STEP {step} OF 4</p>
          <h2>{STEP_TITLES[step]}</h2>
        </div>
        <span className="step-label">
          0{step} <span>/</span> 04
        </span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={step}
        aria-valuemin={1}
        aria-valuemax={4}
      >
        <div className="progress-fill" style={{ width: pct }} />
      </div>
    </>
  );
}
