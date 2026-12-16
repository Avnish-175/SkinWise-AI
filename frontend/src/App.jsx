import Footer from "./components/Footer";
import Header from "./components/Header";
import ProgressBar from "./components/ProgressBar";
import { useSkinAnalysis } from "./hooks/useSkinAnalysis";
import AnalysisStep from "./pages/AnalysisStep";
import QuestionnaireStep from "./pages/QuestionnaireStep";
import ResultsDashboard from "./pages/ResultsDashboard";
import UploadStep from "./pages/UploadStep";

export default function App() {
  const {
    step,
    setStep,
    questionStep,
    setQuestionStep,
    selectedFile,
    previewUrl,
    isValidatingPhoto,
    photoValidation,
    photoError,
    isPhotoAccepted,
    handleSelectFile,
    handleRemoveFile,
    handleValidatePhoto,
    formState,
    setFormState,
    isAnalyzing,
    analysisError,
    results,
    runAnalysisPipeline,
    resetAll,
  } = useSkinAnalysis();

  return (
    <div className="app-shell">
      <Header />
      <main className={`main-container${step === 4 ? " main-container--wide" : ""}`}>
        <section className="hero">
          <p className="eyebrow">PERSONALIZED SKINCARE COMPANION</p>
          <h1>
            Understand your skin.
            <br />
            <em>Build a better routine.</em>
          </h1>
          <p className="hero-copy">
            Validate a selfie locally, share how your skin feels, and explore an
            evidence-referenced routine with curated Indian products.
          </p>
          <div className="trust-row">
            <span>✦ Local PyTorch &amp; OpenCV</span>
            <span>✦ No external paid APIs</span>
            <span>✦ Not a medical diagnosis</span>
          </div>
        </section>

        <ProgressBar step={step} />

        {step === 1 ? (
          <UploadStep
            selectedFile={selectedFile}
            previewUrl={previewUrl}
            isValidating={isValidatingPhoto}
            validation={photoValidation}
            error={photoError}
            isAccepted={isPhotoAccepted}
            onSelectFile={handleSelectFile}
            onRemoveFile={handleRemoveFile}
            onValidate={handleValidatePhoto}
            onContinue={() => setStep(2)}
          />
        ) : null}

        {step === 2 ? (
          <QuestionnaireStep
            questionStep={questionStep}
            setQuestionStep={setQuestionStep}
            formState={formState}
            setFormState={setFormState}
            onBackToPhoto={() => setStep(1)}
            onSubmit={runAnalysisPipeline}
          />
        ) : null}

        {step === 3 ? (
          <AnalysisStep
            isAnalyzing={isAnalyzing}
            error={analysisError}
            onBack={() => setStep(2)}
            onRetry={runAnalysisPipeline}
          />
        ) : null}

        {step === 4 ? (
          <ResultsDashboard
            results={results}
            onBackToQuestionnaire={() => setStep(2)}
            onRestart={resetAll}
          />
        ) : null}
      </main>
      <Footer />
    </div>
  );
}
