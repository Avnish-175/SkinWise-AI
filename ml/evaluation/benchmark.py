"""Benchmark comparison between CustomAcneCNN and MobileNetV3-Small.

Evaluates both models on the exact same held-out test manifest, validates
split consistency, warms up before timing, and saves JSON + PNG reports.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import time
from pathlib import Path
from typing import Any

import matplotlib.pyplot as plt
import numpy as np
import torch
from torch import nn
from torch.utils.data import DataLoader

from ml.datasets.dataset import AcneSeverityDataset, get_eval_transforms
from ml.datasets.manifest import validate_manifest
from ml.models.custom_cnn import CustomAcneCNN
from ml.models.mobilenet import build_mobilenet_v3_small
from ml.training.metrics import compute_classification_metrics


def _file_sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as file:
        for chunk in iter(lambda: file.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def _validate_same_splits(custom_cfg_path: Path, mobilenet_cfg_path: Path, test_manifest: Path) -> None:
    """Require matching train/validation/test manifests for both model runs."""
    if not test_manifest.is_file():
        raise FileNotFoundError(f"Test manifest not found: {test_manifest}")
    if not custom_cfg_path.is_file() or not mobilenet_cfg_path.is_file():
        raise FileNotFoundError("Both model config.json files are required to verify split provenance.")

    with custom_cfg_path.open("r", encoding="utf-8") as file:
        custom_cfg = json.load(file)
    with mobilenet_cfg_path.open("r", encoding="utf-8") as file:
        mobilenet_cfg = json.load(file)

    if custom_cfg.get("seed") != mobilenet_cfg.get("seed"):
        raise ValueError(
            f"Split seed mismatch: CustomAcneCNN ({custom_cfg.get('seed')}) vs "
            f"MobileNetV3-Small ({mobilenet_cfg.get('seed')})."
        )

    custom_splits = Path(custom_cfg["artifacts_dir"]) / "splits"
    mobilenet_splits = Path(mobilenet_cfg["splits_dir"])
    for split_name in ("train.csv", "val.csv", "test.csv"):
        custom_split = custom_splits / split_name
        mobilenet_split = mobilenet_splits / split_name
        if not custom_split.is_file() or not mobilenet_split.is_file():
            raise FileNotFoundError(f"Cannot verify {split_name}: expected split file is missing.")
        if _file_sha256(custom_split) != _file_sha256(mobilenet_split):
            raise ValueError(f"Split mismatch for {split_name}: models do not share identical manifest contents.")

    if _file_sha256(test_manifest) != _file_sha256(custom_splits / "test.csv"):
        raise ValueError("The supplied test manifest does not match the CustomAcneCNN held-out test split.")

def _benchmark_single_model(
    name: str,
    model: nn.Module,
    checkpoint_path: Path,
    test_loader: DataLoader,
    device: torch.device,
    warmup_batches: int = 2,
) -> dict[str, Any]:
    checkpoint = torch.load(checkpoint_path, map_location=device, weights_only=True)
    model.load_state_dict(checkpoint["model_state_dict"])
    model.eval()

    param_count = sum(p.numel() for p in model.parameters())
    checkpoint_size_mb = round(checkpoint_path.stat().st_size / (1024 * 1024), 3)

    # Warm-up pass before timing
    with torch.no_grad():
        for idx, (images, _) in enumerate(test_loader):
            if idx >= warmup_batches:
                break
            _ = model(images.to(device))
        if device.type == "cuda":
            torch.cuda.synchronize()

    all_preds: list[int] = []
    all_targets: list[int] = []
    total_time_sec = 0.0

    with torch.no_grad():
        for images, targets in test_loader:
            images = images.to(device)
            if device.type == "cuda":
                torch.cuda.synchronize()
            start = time.perf_counter()
            logits = model(images)
            if device.type == "cuda":
                torch.cuda.synchronize()
            total_time_sec += time.perf_counter() - start

            preds = torch.argmax(logits, dim=1).cpu().tolist()
            all_preds.extend(preds)
            all_targets.extend(targets.tolist())

    metrics = compute_classification_metrics(all_targets, all_preds, num_classes=4)
    avg_ms = (total_time_sec / max(len(all_targets), 1)) * 1000.0

    return {
        "model_name": name,
        "device": str(device),
        "parameter_count": param_count,
        "checkpoint_size_mb": checkpoint_size_mb,
        "avg_inference_ms_per_image": round(avg_ms, 3),
        "timing_note": "Hardware-dependent measurement; not a universal performance claim.",
        **metrics,
    }


def _save_comparison_plot(results: list[dict[str, Any]], output_path: Path) -> None:
    names = [r["model_name"] for r in results]
    accuracy = [r["accuracy"] for r in results]
    macro_f1 = [r["macro_f1"] for r in results]

    x = np.arange(len(names))
    width = 0.35

    fig, ax = plt.subplots(figsize=(7, 4.5))
    ax.bar(x - width / 2, accuracy, width, label="Accuracy")
    ax.bar(x + width / 2, macro_f1, width, label="Macro F1")
    ax.set_ylabel("Score")
    ax.set_title("CustomAcneCNN vs. MobileNetV3-Small (Held-Out Test)")
    ax.set_xticks(x)
    ax.set_xticklabels(names)
    ax.set_ylim(0, 1.05)
    ax.legend()

    fig.tight_layout()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(output_path, dpi=150)
    plt.close(fig)


def run_benchmark(
    custom_ckpt: Path,
    mobilenet_ckpt: Path,
    test_manifest: Path,
    output_dir: Path,
    batch_size: int = 8,
) -> dict[str, Any]:
    _validate_same_splits(
        custom_ckpt.parent / "config.json",
        mobilenet_ckpt.parent / "config.json",
        test_manifest,
    )

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    test_records, _ = validate_manifest(test_manifest, verify_images=False)
    test_ds = AcneSeverityDataset(test_records, transform=get_eval_transforms())
    test_loader = DataLoader(test_ds, batch_size=batch_size, shuffle=False, num_workers=2)

    custom_model = CustomAcneCNN(num_classes=4).to(device)
    mobilenet_model = build_mobilenet_v3_small(
        num_classes=4, pretrained=False, freeze_backbone=False
    ).to(device)

    custom_res = _benchmark_single_model("CustomAcneCNN", custom_model, custom_ckpt, test_loader, device)
    mobilenet_res = _benchmark_single_model(
        "MobileNetV3-Small", mobilenet_model, mobilenet_ckpt, test_loader, device
    )

    comparison = {
        "test_manifest": str(test_manifest),
        "test_samples": len(test_records),
        "device": str(device),
        "models": [custom_res, mobilenet_res],
    }

    output_dir.mkdir(parents=True, exist_ok=True)
    with (output_dir / "model_comparison.json").open("w", encoding="utf-8") as f:
        json.dump(comparison, f, indent=2)

    _save_comparison_plot([custom_res, mobilenet_res], output_dir / "model_comparison.png")
    return comparison


def main() -> None:
    parser = argparse.ArgumentParser(description="Benchmark CustomAcneCNN vs MobileNetV3-Small.")
    parser.add_argument("--custom-ckpt", default="ml/artifacts/custom_cnn/best_model.pt")
    parser.add_argument("--mobilenet-ckpt", default="ml/artifacts/mobilenet_v3_small/best_model.pt")
    parser.add_argument("--test-manifest", default="ml/artifacts/custom_cnn/splits/test.csv")
    parser.add_argument("--output-dir", default="ml/artifacts/benchmark")
    args = parser.parse_args()

    run_benchmark(
        custom_ckpt=Path(args.custom_ckpt),
        mobilenet_ckpt=Path(args.mobilenet_ckpt),
        test_manifest=Path(args.test_manifest),
        output_dir=Path(args.output_dir),
    )


if __name__ == "__main__":
    main()
