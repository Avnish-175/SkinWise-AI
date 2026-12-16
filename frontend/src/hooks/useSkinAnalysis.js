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
  self_reported_skin_type: "combination",
  oiliness: "moderate",
  dryness_or_tightness: "low",
  irritation_or_sensitivity: "low",
  oily_areas: "t_zone",
  current_routine: "basic",
  current_products_text: "",
  primary_concerns: [],
  product_sensitivities_text: "",
  budget_inr: "1000",
  fragrance_free_preferred: false,
};

export function useSkinAnalysis() {
  const [step, setStep] = useState(1);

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

    const questionnairePayload = {
      self_reported_skin_type: formState.self_reported_skin_type,
      oiliness: formState.oiliness,
      dryness_or_tightness: formState.dryness_or_tightness,
      irritation_or_sensitivity: formState.irritation_or_sensitivity,
      oily_areas: formState.oily_areas,
      current_routine: formState.current_routine,
      current_products:
        formState.current_routine === "none"
          ? []
          : parseCommaList(formState.current_products_text),
      primary_concerns: formState.primary_concerns,
      product_sensitivities: parseCommaList(formState.product_sensitivities_text),
      budget_inr: formState.budget_inr ? Number(formState.budget_inr) : null,
      fragrance_free_preferred: Boolean(formState.fragrance_free_preferred),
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
