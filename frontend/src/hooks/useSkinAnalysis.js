import { useCallback, useEffect, useState } from "react";
import {
  analyzeImage,
  generateRoutine,
  getRecommendedProducts,
  submitQuestionnaire,
  validateImage,
} from "../services/api";
import { parseCommaList, validateImageFileClient } from "../utils/validators";

const INITIAL_FORM = {
  skin_type_choice: "",
  primary_concerns: [],
  sensitivity_choice: "",
  behaviour_choice: "",
  current_routine: "",
  current_products_text: "",
  product_sensitivities_text: "",
  budget_choice: "",
  fragrance_choice: "",
};

const BEHAVIOUR_MAP = {
  shiny_all_over: { oiliness: "high", dryness_or_tightness: "low", oily_areas: "all_over" },
  oily_t_zone: { oiliness: "moderate", dryness_or_tightness: "moderate", oily_areas: "t_zone" },
  tight_dry: { oiliness: "low", dryness_or_tightness: "high", oily_areas: "none" },
  balanced: { oiliness: "low", dryness_or_tightness: "low", oily_areas: "none" },
};

const SENSITIVITY_MAP = {
  yes: "high",
  sometimes: "moderate",
  no: "low",
  not_sure: "moderate",
};

export function useSkinAnalysis() {
  const [step, setStep] = useState(1);
  const [questionStep, setQuestionStep] = useState(0);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isValidatingPhoto, setIsValidatingPhoto] = useState(false);
  const [photoValidation, setPhotoValidation] = useState(null);
  const [photoError, setPhotoError] = useState(null);

  const [formState, setFormState] = useState(INITIAL_FORM);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState(null);
  const [results, setResults] = useState(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleSelectFile = useCallback(
    (file) => {
      setPhotoError(null);
      setPhotoValidation(null);
      const clientErr = validateImageFileClient(file);
      if (clientErr) {
        setPhotoError(clientErr);
        return;
      }
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    },
    [previewUrl]
  );

  const handleRemoveFile = useCallback(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setSelectedFile(null);
    setPhotoValidation(null);
    setPhotoError(null);
  }, [previewUrl]);

  const handleValidatePhoto = useCallback(async () => {
    if (!selectedFile || isValidatingPhoto) return;
    setIsValidatingPhoto(true);
    setPhotoError(null);
    setPhotoValidation(null);
    try {
      const data = await validateImage(selectedFile);
      setPhotoValidation(data);
    } catch (err) {
      setPhotoError(err.message || "Photo validation failed.");
    } finally {
      setIsValidatingPhoto(false);
    }
  }, [selectedFile, isValidatingPhoto]);

  const runAnalysisPipeline = useCallback(async () => {
    if (!selectedFile || isAnalyzing) return;
    setStep(3);
    setIsAnalyzing(true);
    setAnalysisError(null);

    const behaviour = BEHAVIOUR_MAP[formState.behaviour_choice] || BEHAVIOUR_MAP.balanced;
    const skinTypeVal =
      formState.skin_type_choice && formState.skin_type_choice !== "not_sure"
        ? formState.skin_type_choice
        : null;
    const budgetVal =
      formState.budget_choice && formState.budget_choice !== "none"
        ? Number(formState.budget_choice)
        : null;

    const questionnairePayload = {
      self_reported_skin_type: skinTypeVal,
      oiliness: behaviour.oiliness,
      dryness_or_tightness: behaviour.dryness_or_tightness,
      irritation_or_sensitivity: SENSITIVITY_MAP[formState.sensitivity_choice] || "low",
      oily_areas: behaviour.oily_areas,
      current_routine: formState.current_routine || "basic",
      current_products:
        formState.current_routine === "none"
          ? []
          : parseCommaList(formState.current_products_text),
      primary_concerns: formState.primary_concerns,
      product_sensitivities: parseCommaList(formState.product_sensitivities_text),
      budget_inr: budgetVal,
      fragrance_free_preferred: formState.fragrance_choice === "yes",
    };

    try {
      const [imageAnalysis, profile] = await Promise.all([
        analyzeImage(selectedFile),
        submitQuestionnaire(questionnairePayload),
      ]);

      const acneGrade =
        imageAnalysis && imageAnalysis.analysis_available
          ? imageAnalysis.predicted_grade
          : null;

      const routine = await generateRoutine({
        skin_type: profile.estimated_skin_type,
        is_sensitive: profile.sensitivity.is_sensitive,
        sensitivity_level: profile.sensitivity.level,
        primary_concerns: profile.primary_concerns,
        current_routine: profile.current_routine,
        current_products: profile.current_products,
        product_sensitivities: profile.sensitivity.reported_product_sensitivities,
        acne_grade: acneGrade,
      });

      const products = await getRecommendedProducts({
        skin_type: profile.estimated_skin_type,
        is_sensitive: profile.sensitivity.is_sensitive,
        sensitivity_level: profile.sensitivity.level,
        primary_concerns: profile.primary_concerns,
        product_sensitivities: profile.sensitivity.reported_product_sensitivities,
        suggested_ingredients: routine.suggested_ingredients.map((i) => i.name),
        suitable_categories: routine.suitable_categories,
        budget_inr: profile.budget_inr,
        fragrance_free_preferred: profile.fragrance_free_preferred,
        acne_grade: acneGrade,
      });

      setResults({ imageAnalysis, profile, routine, products });
      setStep(4);
    } catch (err) {
      setAnalysisError(err.message || "Analysis could not complete.");
    } finally {
      setIsAnalyzing(false);
    }
  }, [selectedFile, isAnalyzing, formState]);

  const resetAll = useCallback(() => {
    handleRemoveFile();
    setFormState(INITIAL_FORM);
    setQuestionStep(0);
    setResults(null);
    setAnalysisError(null);
    setStep(1);
  }, [handleRemoveFile]);

  const isPhotoAccepted = Boolean(
    photoValidation && photoValidation.status === "acceptable"
  );

  return {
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
  };
}
