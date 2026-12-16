"""Classification metrics for training and evaluation."""

from __future__ import annotations

from typing import Any

from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    precision_recall_fscore_support,
)


def compute_classification_metrics(
    y_true: list[int],
    y_pred: list[int],
    num_classes: int = 4,
) -> dict[str, Any]:
    """Compute accuracy, macro/per-class precision, recall, F1, and confusion matrix."""
    labels = list(range(num_classes))
    accuracy = float(accuracy_score(y_true, y_pred))

    macro_p, macro_r, macro_f1, _ = precision_recall_fscore_support(
        y_true, y_pred, labels=labels, average="macro", zero_division=0
    )
    per_p, per_r, per_f1, support = precision_recall_fscore_support(
        y_true, y_pred, labels=labels, average=None, zero_division=0
    )

    cm = confusion_matrix(y_true, y_pred, labels=labels).tolist()
    report_dict = classification_report(
        y_true,
        y_pred,
        labels=labels,
        target_names=[f"grade_{i}" for i in labels],
        output_dict=True,
        zero_division=0,
    )

    per_class = {
        f"grade_{i}": {
            "precision": round(float(per_p[i]), 4),
            "recall": round(float(per_r[i]), 4),
            "f1": round(float(per_f1[i]), 4),
            "support": int(support[i]),
        }
        for i in labels
    }

    return {
        "accuracy": round(accuracy, 4),
        "macro_precision": round(float(macro_p), 4),
        "macro_recall": round(float(macro_r), 4),
        "macro_f1": round(float(macro_f1), 4),
        "per_class": per_class,
        "confusion_matrix": cm,
        "classification_report": report_dict,
    }
