"""Evaluation script for CustomAcneCNN on the held-out test split."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import torch
from torch.utils.data import DataLoader

from ml.datasets.dataset import AcneSeverityDataset, get_eval_transforms
from ml.datasets.manifest import validate_manifest
from ml.models.custom_cnn import CustomAcneCNN
from ml.training.metrics import compute_classification_metrics


def save_confusion_matrix_plot(cm: list[list[int]], output_path: Path) -> None:
    cm_array = np.array(cm)
    fig, ax = plt.subplots(figsize=(6, 5))
    im = ax.imshow(cm_array, interpolation="nearest", cmap="Blues")
    fig.colorbar(im, ax=ax)

    classes = [f"Grade {i}" for i in range(cm_array.shape[0])]
    ax.set(
        xticks=np.arange(cm_array.shape[1]),
        yticks=np.arange(cm_array.shape[0]),
        xticklabels=classes,
        yticklabels=classes,
        ylabel="True label",
        xlabel="Predicted label",
        title="CustomAcneCNN Confusion Matrix",
    )

    thresh = cm_array.max() / 2.0 if cm_array.size > 0 else 0
    for i in range(cm_array.shape[0]):
        for j in range(cm_array.shape[1]):
            ax.text(
                j,
                i,
                format(cm_array[i, j], "d"),
                ha="center",
                va="center",
                color="white" if cm_array[i, j] > thresh else "black",
            )

    fig.tight_layout()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(output_path, dpi=150)
    plt.close(fig)


def evaluate(
    checkpoint_path: Path,
    test_manifest_path: Path,
    output_dir: Path,
    batch_size: int = 8,
) -> dict[str, object]:
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    test_records, _ = validate_manifest(test_manifest_path, verify_images=False)
    test_ds = AcneSeverityDataset(test_records, transform=get_eval_transforms())
    test_loader = DataLoader(test_ds, batch_size=batch_size, shuffle=False, num_workers=2)

    model = CustomAcneCNN(num_classes=4).to(device)
    checkpoint = torch.load(checkpoint_path, map_location=device, weights_only=True)
    model.load_state_dict(checkpoint["model_state_dict"])
    model.eval()

    all_preds: list[int] = []
    all_targets: list[int] = []

    with torch.no_grad():
        for images, targets in test_loader:
            images = images.to(device)
            logits = model(images)
            preds = torch.argmax(logits, dim=1).cpu().tolist()
            all_preds.extend(preds)
            all_targets.extend(targets.tolist())

    metrics = compute_classification_metrics(all_targets, all_preds, num_classes=4)
    metrics["device"] = str(device)
    metrics["checkpoint"] = str(checkpoint_path)

    output_dir.mkdir(parents=True, exist_ok=True)
    with (output_dir / "evaluation_metrics.json").open("w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    save_confusion_matrix_plot(metrics["confusion_matrix"], output_dir / "confusion_matrix.png")
    return metrics


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluate CustomAcneCNN on the held-out test set.")
    parser.add_argument("--checkpoint", default="ml/artifacts/custom_cnn/best_model.pt")
    parser.add_argument("--test-manifest", default="ml/artifacts/custom_cnn/splits/test.csv")
    parser.add_argument("--output-dir", default="ml/artifacts/custom_cnn")
    args = parser.parse_args()

    evaluate(
        checkpoint_path=Path(args.checkpoint),
        test_manifest_path=Path(args.test_manifest),
        output_dir=Path(args.output_dir),
    )


if __name__ == "__main__":
    main()
