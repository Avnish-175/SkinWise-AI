import FormField from "../components/FormField";
import OptionCard from "../components/OptionCard";
import QuestionScreen from "../components/QuestionScreen";

const SKIN_TYPE_OPTIONS = [
  { value: "oily", title: "Oily", subtitle: "Noticeable shine across most of my face" },
  { value: "dry", title: "Dry", subtitle: "Often feels tight, rough, or flaky" },
  { value: "combination", title: "Combination", subtitle: "Oily T-zone with normal or dry cheeks" },
  { value: "normal", title: "Normal", subtitle: "Generally balanced and comfortable" },
  { value: "not_sure", title: "Not sure", subtitle: "We will rely on how your skin behaves" },
];

const CONCERN_OPTIONS = [
  { value: "acne_spots", title: "Acne & pimples", subtitle: "Breakouts, clogged pores, or blemishes" },
  { value: "oil_control", title: "Excess oil", subtitle: "Midday shine or greasy feel" },
  { value: "dryness", title: "Dryness", subtitle: "Tightness, dehydration, or flakiness" },
  { value: "redness", title: "Redness & irritation", subtitle: "Flushing or reactive patches" },
  { value: "uneven_tone", title: "Uneven skin tone", subtitle: "Post-blemish marks or dullness" },
  { value: "barrier_repair", title: "General skincare", subtitle: "Simple, healthy daily maintenance" },
];

const SENSITIVITY_OPTIONS = [
  { value: "yes", title: "Yes, easily", subtitle: "Frequent stinging, redness, or reactions" },
  { value: "sometimes", title: "Sometimes", subtitle: "Reacts to strong actives or weather changes" },
  { value: "no", title: "Rarely / No", subtitle: "Tolerates most skincare products well" },
  { value: "not_sure", title: "Not sure", subtitle: "Haven't noticed a clear pattern yet" },
];

const BEHAVIOUR_OPTIONS = [
  { value: "shiny_all_over", title: "Shiny all over", subtitle: "Feels oily a few hours after cleansing" },
  { value: "oily_t_zone", title: "Oily T-zone, normal/dry cheeks", subtitle: "Forehead & nose get shiny; cheeks don't" },
  { value: "tight_dry", title: "Tight, dry, or flaky", subtitle: "Needs moisture soon after washing" },
  { value: "balanced", title: "Comfortable & balanced", subtitle: "Neither overly shiny nor tight" },
];

const ROUTINE_OPTIONS = [
  { value: "none", title: "No routine yet", subtitle: "Starting fresh with the essentials" },
  { value: "basic", title: "Basic routine", subtitle: "Cleanser, moisturizer, or sunscreen" },
  { value: "active_heavy", title: "Detailed routine", subtitle: "Already using serums or exfoliants" },
];

const BUDGET_OPTIONS = [
  { value: "500", title: "Under ₹500", subtitle: "Affordable everyday essentials" },
  { value: "1000", title: "₹500 – ₹1,000", subtitle: "Mid-range Indian skincare options" },
  { value: "2000", title: "₹1,000 – ₹2,000", subtitle: "Broader brand & active selection" },
  { value: "none", title: "No fixed budget", subtitle: "Show all compatible products" },
];

const FRAGRANCE_OPTIONS = [
  { value: "yes", title: "Yes, fragrance-free", subtitle: "Prioritize fragrance-free formulations" },
  { value: "no", title: "No", subtitle: "Fragrance is okay if otherwise suitable" },
  { value: "no_preference", title: "No preference", subtitle: "Show all compatible options" },
];

export default function QuestionnaireStep({
  questionStep,
  setQuestionStep,
  formState,
  setFormState,
  onBackToPhoto,
  onSubmit,
}) {
  const updateField = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const toggleConcern = (value) => {
    setFormState((prev) => {
      const exists = prev.primary_concerns.includes(value);
      return {
        ...prev,
        primary_concerns: exists
          ? prev.primary_concerns.filter((c) => c !== value)
          : [...prev.primary_concerns, value],
      };
    });
  };

  // Welcome screen (sub-step 0)
  if (questionStep === 0) {
    return (
      <section className="panel anim-enter" aria-label="Questionnaire introduction">
        <div className="welcome-card">
          <div className="welcome-badge" aria-hidden="true">✦</div>
          <p className="eyebrow">GUIDED SKIN CONSULTATION</p>
          <h3 className="question-prompt">Let&apos;s understand your skin a little better.</h3>
          <p className="question-helper">
            Everyone&apos;s skin is different. Answer 8 quick, simple questions so we can
            tailor your routine and Indian product suggestions.
          </p>
          <div className="nav-row">
            <button className="button button-secondary" type="button" onClick={onBackToPhoto}>
              ← Back to Photo
            </button>
            <button
              className="button button-primary"
              type="button"
              onClick={() => setQuestionStep(1)}
            >
              Let&apos;s Begin →
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Final confirmation screen (sub-step 9)
  if (questionStep === 9) {
    return (
      <section className="panel anim-enter" aria-label="Ready to analyze">
        <div className="confirm-card">
          <div className="welcome-badge" aria-hidden="true">✓</div>
          <p className="eyebrow">ALL SET</p>
          <h3 className="question-prompt">Perfect! We have everything we need.</h3>
          <p className="question-helper">
            We&apos;ll combine your validated photo with your answers to run local PyTorch
            analysis, build your AM/PM routine, and match Indian skincare products.
          </p>
          <div className="nav-row">
            <button
              className="button button-secondary"
              type="button"
              onClick={() => setQuestionStep(8)}
            >
              ← Review Last Step
            </button>
            <button className="button button-primary" type="button" onClick={onSubmit}>
              Analyze My Skin →
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="panel" aria-label={`Question ${questionStep} of 8`}>
      {questionStep === 1 ? (
        <QuestionScreen
          questionNumber={1}
          totalQuestions={8}
          prompt="First, how would you describe your skin?"
          helper="Choose the option that feels closest on a typical day."
          canProceed={Boolean(formState.skin_type_choice)}
          onBack={() => setQuestionStep(0)}
          onNext={() => setQuestionStep(2)}
        >
          <div className="option-grid">
            {SKIN_TYPE_OPTIONS.map((opt, idx) => (
              <OptionCard
                key={opt.value}
                index={idx}
                title={opt.title}
                subtitle={opt.subtitle}
                selected={formState.skin_type_choice === opt.value}
                onClick={() => updateField("skin_type_choice", opt.value)}
              />
            ))}
          </div>
        </QuestionScreen>
      ) : null}

      {questionStep === 2 ? (
        <QuestionScreen
          questionNumber={2}
          totalQuestions={8}
          prompt="What would you most like to improve?"
          helper="Select one or more goals that matter most to you."
          canProceed={formState.primary_concerns.length > 0}
          onBack={() => setQuestionStep(1)}
          onNext={() => setQuestionStep(3)}
        >
          <div className="option-grid">
            {CONCERN_OPTIONS.map((opt, idx) => (
              <OptionCard
                key={opt.value}
                index={idx}
                title={opt.title}
                subtitle={opt.subtitle}
                selected={formState.primary_concerns.includes(opt.value)}
                onClick={() => toggleConcern(opt.value)}
              />
            ))}
          </div>
        </QuestionScreen>
      ) : null}

      {questionStep === 3 ? (
        <QuestionScreen
          questionNumber={3}
          totalQuestions={8}
          prompt="Does your skin get irritated easily?"
          helper="This helps us decide how gentle your routine should be."
          canProceed={Boolean(formState.sensitivity_choice)}
          onBack={() => setQuestionStep(2)}
          onNext={() => setQuestionStep(4)}
        >
          <div className="option-grid">
            {SENSITIVITY_OPTIONS.map((opt, idx) => (
              <OptionCard
                key={opt.value}
                index={idx}
                title={opt.title}
                subtitle={opt.subtitle}
                selected={formState.sensitivity_choice === opt.value}
                onClick={() => updateField("sensitivity_choice", opt.value)}
              />
            ))}
          </div>
        </QuestionScreen>
      ) : null}

      {questionStep === 4 ? (
        <QuestionScreen
          questionNumber={4}
          totalQuestions={8}
          prompt="How does your skin usually feel a few hours after cleansing?"
          helper="Think about a normal day without heavy makeup or products."
          canProceed={Boolean(formState.behaviour_choice)}
          onBack={() => setQuestionStep(3)}
          onNext={() => setQuestionStep(5)}
        >
          <div className="option-grid">
            {BEHAVIOUR_OPTIONS.map((opt, idx) => (
              <OptionCard
                key={opt.value}
                index={idx}
                title={opt.title}
                subtitle={opt.subtitle}
                selected={formState.behaviour_choice === opt.value}
                onClick={() => updateField("behaviour_choice", opt.value)}
              />
            ))}
          </div>
        </QuestionScreen>
      ) : null}

      {questionStep === 5 ? (
        <QuestionScreen
          questionNumber={5}
          totalQuestions={8}
          prompt="Are you currently following a skincare routine?"
          helper="We'll keep recommendations simple and suited to your experience."
          canProceed={Boolean(formState.current_routine)}
          onBack={() => setQuestionStep(4)}
          onNext={() => setQuestionStep(6)}
        >
          <div className="option-grid">
            {ROUTINE_OPTIONS.map((opt, idx) => (
              <OptionCard
                key={opt.value}
                index={idx}
                title={opt.title}
                subtitle={opt.subtitle}
                selected={formState.current_routine === opt.value}
                onClick={() => updateField("current_routine", opt.value)}
              />
            ))}
          </div>
          {formState.current_routine && formState.current_routine !== "none" ? (
            <div className="field-full anim-enter">
              <FormField label="Any products you currently use? (optional)">
                <input
                  type="text"
                  maxLength={250}
                  placeholder="e.g. Cetaphil cleanser, sunscreen"
                  value={formState.current_products_text}
                  onChange={(e) => updateField("current_products_text", e.target.value)}
                />
              </FormField>
            </div>
          ) : null}
        </QuestionScreen>
      ) : null}

      {questionStep === 6 ? (
        <QuestionScreen
          questionNumber={6}
          totalQuestions={8}
          prompt="Are there any ingredients or products your skin doesn't tolerate?"
          helper="Optional — you can skip this step if you have no known triggers."
          canProceed={true}
          nextLabel={formState.product_sensitivities_text.trim() ? "Next →" : "Skip / Next →"}
          onBack={() => setQuestionStep(5)}
          onNext={() => setQuestionStep(7)}
        >
          <div className="field-full">
            <FormField
              label="Known allergies or triggers (optional)"
              hint="Separate multiple items with commas. Matching ingredients will be excluded."
            >
              <input
                type="text"
                maxLength={300}
                placeholder="e.g. salicylic acid, fragrance"
                value={formState.product_sensitivities_text}
                onChange={(e) => updateField("product_sensitivities_text", e.target.value)}
              />
            </FormField>
          </div>
        </QuestionScreen>
      ) : null}

      {questionStep === 7 ? (
        <QuestionScreen
          questionNumber={7}
          totalQuestions={8}
          prompt="What's your preferred budget per skincare product?"
          helper="Used to rank Indian skincare products within your comfort range."
          canProceed={Boolean(formState.budget_choice)}
          onBack={() => setQuestionStep(6)}
          onNext={() => setQuestionStep(8)}
        >
          <div className="option-grid">
            {BUDGET_OPTIONS.map((opt, idx) => (
              <OptionCard
                key={opt.value}
                index={idx}
                title={opt.title}
                subtitle={opt.subtitle}
                selected={formState.budget_choice === opt.value}
                onClick={() => updateField("budget_choice", opt.value)}
              />
            ))}
          </div>
        </QuestionScreen>
      ) : null}

      {questionStep === 8 ? (
        <QuestionScreen
          questionNumber={8}
          totalQuestions={8}
          prompt="One last thing! Do you prefer fragrance-free products?"
          helper="Fragrance-free formulas are often gentler on reactive skin."
          canProceed={Boolean(formState.fragrance_choice)}
          nextLabel="Review & Finish →"
          onBack={() => setQuestionStep(7)}
          onNext={() => setQuestionStep(9)}
        >
          <div className="option-grid">
            {FRAGRANCE_OPTIONS.map((opt, idx) => (
              <OptionCard
                key={opt.value}
                index={idx}
                title={opt.title}
                subtitle={opt.subtitle}
                selected={formState.fragrance_choice === opt.value}
                onClick={() => updateField("fragrance_choice", opt.value)}
              />
            ))}
          </div>
        </QuestionScreen>
      ) : null}
    </section>
  );
}
