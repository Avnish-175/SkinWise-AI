import { useEffect, useState } from "react";
import ErrorState from "../components/ErrorState";

const LOADING_MESSAGES = [
  "Understanding your skin profile...",
  "Personalizing your skincare routine...",
  "Finding suitable products...",
];

export default function AnalysisStep({ isAnalyzing, error, onBack, onRetry }) {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    if (!isAnalyzing) return undefined;
    const timer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1800);
    return () => clearInterval(timer);
  }, [isAnalyzing]);

  return (
    <section className="panel anim-enter" aria-label="Step 3: Analysis">
      {isAnalyzing ? (
        <div className="welcome-card" role="status" aria-live="polite">
          <div className="pulse-orb" aria-hidden="true">✦</div>
          <h3 className="question-prompt">{LOADING_MESSAGES[msgIndex]}</h3>
          <p className="question-helper">
            Running local PyTorch visual analysis and database-backed personalization.
          </p>
          <div className="skeleton-stack" aria-hidden="true">
            <div className="skeleton-line" style={{ width: "85%" }} />
            <div className="skeleton-line" style={{ width: "70%" }} />
            <div className="skeleton-line" style={{ width: "60%" }} />
          </div>
        </div>
      ) : null}

      <ErrorState title="Analysis could not complete" message={error} />

      {!isAnalyzing && error ? (
        <div className="nav-row">
          <button className="button button-secondary" type="button" onClick={onBack}>
            ← Back to Questionnaire
          </button>
          <button className="button button-primary" type="button" onClick={onRetry}>
            Retry Analysis
          </button>
        </div>
      ) : null}
    </section>
  );
}
