export default function QuestionScreen({
  questionNumber,
  totalQuestions,
  prompt,
  helper,
  canProceed,
  nextLabel = "Next →",
  onBack,
  onNext,
  children,
}) {
  const pct = `${Math.round((questionNumber / totalQuestions) * 100)}%`;

  return (
    <div key={questionNumber} className="anim-enter">
      <div className="sub-progress-row">
        <span>
          Question {questionNumber} of {totalQuestions}
        </span>
        <span>{pct}</span>
      </div>
      <div className="sub-progress-track" aria-hidden="true">
        <div className="sub-progress-fill" style={{ width: pct }} />
      </div>

      <div className="question-split">
        <div>
          <h3 className="question-prompt">{prompt}</h3>
          {helper ? <p className="question-helper">{helper}</p> : null}

          <div className="nav-row">
            <button className="button button-secondary" type="button" onClick={onBack}>
              ← Back
            </button>
            <button
              className="button button-primary"
              type="button"
              disabled={!canProceed}
              onClick={onNext}
            >
              {nextLabel}
            </button>
          </div>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
}
