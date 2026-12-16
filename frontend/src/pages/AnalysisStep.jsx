import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";

export default function AnalysisStep({ isAnalyzing, error, onBack, onRetry }) {
  return (
    <section className="panel" aria-label="Step 3: Analysis">
      {isAnalyzing ? (
        <LoadingState
          title="Running local analysis…"
          message="Running PyTorch image analysis, questionnaire profiling, dynamic routine scoring, and Indian product matching."
        />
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
