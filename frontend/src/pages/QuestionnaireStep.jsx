import FormField from "../components/FormField";

const CONCERN_OPTIONS = [
  { value: "acne_spots", label: "Acne-like spots" },
  { value: "oil_control", label: "Excess oil" },
  { value: "dryness", label: "Dryness / tightness" },
  { value: "redness", label: "Visible redness" },
  { value: "uneven_tone", label: "Uneven tone" },
  { value: "barrier_repair", label: "Barrier support" },
];

export default function QuestionnaireStep({ formState, setFormState, onBack, onSubmit }) {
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

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <section className="panel" aria-label="Step 2: Skin questionnaire">
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <FormField label="Self-reported skin type">
            <select
              value={formState.self_reported_skin_type}
              onChange={(e) => updateField("self_reported_skin_type", e.target.value)}
              required
            >
              <option value="oily">Oily</option>
              <option value="dry">Dry</option>
              <option value="combination">Combination</option>
              <option value="normal">Normal</option>
            </select>
          </FormField>

          <FormField label="How oily does your skin feel?">
            <select
              value={formState.oiliness}
              onChange={(e) => updateField("oiliness", e.target.value)}
              required
            >
              <option value="low">Rarely oily</option>
              <option value="moderate">Sometimes oily</option>
              <option value="high">Frequently oily</option>
            </select>
          </FormField>

          <FormField label="How often does it feel dry or tight?">
            <select
              value={formState.dryness_or_tightness}
              onChange={(e) => updateField("dryness_or_tightness", e.target.value)}
              required
            >
              <option value="low">Rarely</option>
              <option value="moderate">Sometimes</option>
              <option value="high">Frequently</option>
            </select>
          </FormField>

          <FormField label="How easily does it get irritated?">
            <select
              value={formState.irritation_or_sensitivity}
              onChange={(e) => updateField("irritation_or_sensitivity", e.target.value)}
              required
            >
              <option value="low">Rarely</option>
              <option value="moderate">Sometimes</option>
              <option value="high">Often</option>
            </select>
          </FormField>

          <FormField label="Where do you notice oiliness?">
            <select
              value={formState.oily_areas}
              onChange={(e) => updateField("oily_areas", e.target.value)}
              required
            >
              <option value="t_zone">T-zone (forehead, nose, chin)</option>
              <option value="all_over">All over face</option>
              <option value="cheeks_or_patches">Cheeks or patches</option>
              <option value="none">No particular area</option>
            </select>
          </FormField>

          <FormField label="Current skincare routine">
            <select
              value={formState.current_routine}
              onChange={(e) => updateField("current_routine", e.target.value)}
              required
            >
              <option value="none">No routine yet</option>
              <option value="basic">Basic (cleanser / moisturizer)</option>
              <option value="active_heavy">Uses active serums/exfoliants</option>
            </select>
          </FormField>

          <FormField label="Preferred max budget per product (INR)">
            <select
              value={formState.budget_inr}
              onChange={(e) => updateField("budget_inr", e.target.value)}
            >
              <option value="">Any budget</option>
              <option value="500">Up to ₹500</option>
              <option value="1000">Up to ₹1,000</option>
              <option value="2000">Up to ₹2,000</option>
            </select>
          </FormField>

          <div className="field">
            <span>Product preference</span>
            <label className="check-option">
              <input
                type="checkbox"
                checked={formState.fragrance_free_preferred}
                onChange={(e) => updateField("fragrance_free_preferred", e.target.checked)}
              />
              <span>Prefer fragrance-free products</span>
            </label>
          </div>
        </div>

        <fieldset className="concern-group">
          <legend>Primary skin concerns (select any)</legend>
          {CONCERN_OPTIONS.map((opt) => (
            <label key={opt.value} className="check-option">
              <input
                type="checkbox"
                checked={formState.primary_concerns.includes(opt.value)}
                onChange={() => toggleConcern(opt.value)}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </fieldset>

        {formState.current_routine !== "none" ? (
          <div className="field-full">
            <FormField label="Products you currently use (optional)">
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

        <div className="field-full">
          <FormField
            label="Known ingredient allergies or triggers (optional)"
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

        <div className="nav-row">
          <button className="button button-secondary" type="button" onClick={onBack}>
            ← Back
          </button>
          <button className="button button-primary" type="submit">
            Analyze &amp; Build Plan →
          </button>
        </div>
      </form>
    </section>
  );
}
