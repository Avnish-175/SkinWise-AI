"""Training pipeline for CustomAcneCNN (R&D baseline)."""

from __future__ import annotations

import argparse
import json
import random
from pathlib import Path

import numpy as np
import torch
from torch import nn
from torch.utils.data import DataLoader

from ml.datasets.dataset import AcneSeverityDataset, get_eval_transforms, get_train_transforms
from ml.datasets.manifest import ManifestRecord, validate_manifest
from ml.datasets.split import create_splits
from ml.models.custom_cnn import CustomAcneCNN
from ml.training.config import TrainConfig
from ml.training.metrics import compute_classification_metrics


def set_seed(seed: int) -> None:
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


def compute_class_weights(records: list[ManifestRecord], num_classes: int = 4) -> torch.Tensor:
    counts = np.zeros(num_classes, dtype=np.float32)
    for rec in records:
        counts[rec.label] += 1.0
    counts = np.maximum(counts, 1.0)
    weights = counts.sum() / (num_classes * counts)
    return torch.tensor(weights, dtype=torch.float32)


def run_epoch(
    model: nn.Module,
    loader: DataLoader,
    criterion: nn.Module,
    device: torch.device,
    optimizer: torch.optim.Optimizer | None = None,
    scaler: torch.amp.GradScaler | None = None,
) -> tuple[float, float]:
    is_train = optimizer is not None
    model.train(is_train)
    if is_train:
        # Keep BatchNorm running statistics fixed for fully frozen transfer-learning blocks.
        for module in model.modules():
            if isinstance(module, nn.modules.batchnorm._BatchNorm) and not any(
                parameter.requires_grad for parameter in module.parameters()
            ):
                module.eval()

    total_loss = 0.0
    all_preds: list[int] = []
    all_targets: list[int] = []

    with torch.set_grad_enabled(is_train):
        for images, targets in loader:
            images = images.to(device, non_blocking=True)
            targets = targets.to(device, non_blocking=True)

            if is_train:
                optimizer.zero_grad(set_to_none=True)

            use_amp = scaler is not None and device.type == "cuda"
            with torch.amp.autocast(device_type=device.type, enabled=use_amp):
                logits = model(images)
                loss = criterion(logits, targets)

            if is_train:
                if scaler is not None and use_amp:
                    scaler.scale(loss).backward()
                    scaler.step(optimizer)
                    scaler.update()
                else:
                    loss.backward()
                    optimizer.step()

            total_loss += float(loss.item()) * images.size(0)
            preds = torch.argmax(logits, dim=1).detach().cpu().tolist()
            all_preds.extend(preds)
            all_targets.extend(targets.detach().cpu().tolist())

    avg_loss = total_loss / max(len(all_targets), 1)
    metrics = compute_classification_metrics(all_targets, all_preds)
    return avg_loss, metrics["macro_f1"]


def train(config: TrainConfig) -> None:
    set_seed(config.seed)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    artifacts_dir = Path(config.artifacts_dir)
    artifacts_dir.mkdir(parents=True, exist_ok=True)
    config.save(artifacts_dir / "config.json")

    # 1. Validate manifest & save validation report
    records, val_report = validate_manifest(Path(config.manifest_path), verify_images=True)
    val_report.to_json(artifacts_dir / "dataset_validation_report.json")
    if not records:
        raise RuntimeError("No valid records found in manifest. Aborting training.")

    # 2. Deterministic split (test set is saved but never touched during training)
    splits_dir = artifacts_dir / "splits"
    create_splits(records, output_dir=splits_dir, seed=config.seed)
    train_records, _ = validate_manifest(splits_dir / "train.csv", verify_images=False)
    val_records, _ = validate_manifest(splits_dir / "val.csv", verify_images=False)

    train_ds = AcneSeverityDataset(train_records, transform=get_train_transforms(config.image_size))
    val_ds = AcneSeverityDataset(val_records, transform=get_eval_transforms(config.image_size))

    pin_mem = device.type == "cuda"
    train_loader = DataLoader(
        train_ds,
        batch_size=config.batch_size,
        shuffle=True,
        num_workers=config.num_workers,
        pin_memory=pin_mem,
    )
    val_loader = DataLoader(
        val_ds,
        batch_size=config.batch_size,
        shuffle=False,
        num_workers=config.num_workers,
        pin_memory=pin_mem,
    )

    # 3. Model, loss, optimizer
    model = CustomAcneCNN(num_classes=config.num_classes, dropout_rate=config.dropout_rate).to(device)
    weights = compute_class_weights(train_records, config.num_classes).to(device) if config.use_class_weights else None
    criterion = nn.CrossEntropyLoss(weight=weights)
    optimizer = torch.optim.AdamW(model.parameters(), lr=config.learning_rate, weight_decay=config.weight_decay)
    scaler = torch.amp.GradScaler("cuda") if (config.use_amp and device.type == "cuda") else None

    # 4. Training loop with early stopping
    history: dict[str, object] = {"device": str(device), "epochs": []}
    best_metric = -1.0 if config.early_stopping_metric == "val_macro_f1" else float("inf")
    epochs_no_improve = 0

    for epoch in range(1, config.epochs + 1):
        train_loss, train_f1 = run_epoch(model, train_loader, criterion, device, optimizer=optimizer, scaler=scaler)
        val_loss, val_f1 = run_epoch(model, val_loader, criterion, device)

        epoch_log = {
            "epoch": epoch,
            "train_loss": round(train_loss, 4),
            "train_macro_f1": round(train_f1, 4),
            "val_loss": round(val_loss, 4),
            "val_macro_f1": round(val_f1, 4),
        }
        history["epochs"].append(epoch_log)  # type: ignore[union-attr]

        improved = (
            val_f1 > best_metric
            if config.early_stopping_metric == "val_macro_f1"
            else val_loss < best_metric
        )
        if improved:
            best_metric = val_f1 if config.early_stopping_metric == "val_macro_f1" else val_loss
            epochs_no_improve = 0
            torch.save(
                {
                    "epoch": epoch,
                    "model_state_dict": model.state_dict(),
                    "best_metric": best_metric,
                    "metric_name": config.early_stopping_metric,
                },
                artifacts_dir / "best_model.pt",
            )
        else:
            epochs_no_improve += 1
            if epochs_no_improve >= config.patience:
                break

    with (artifacts_dir / "training_history.json").open("w", encoding="utf-8") as f:
        json.dump(history, f, indent=2)


def main() -> None:
    parser = argparse.ArgumentParser(description="Train CustomAcneCNN on a validated CSV manifest.")
    parser.add_argument("--manifest", required=True, help="Path to CSV manifest.")
    parser.add_argument("--artifacts-dir", default="ml/artifacts/custom_cnn")
    parser.add_argument("--epochs", type=int, default=15)
    parser.add_argument("--batch-size", type=int, default=8)
    parser.add_argument("--lr", type=float, default=0.001)
    args = parser.parse_args()

    cfg = TrainConfig(
        manifest_path=args.manifest,
        artifacts_dir=args.artifacts_dir,
        epochs=args.epochs,
        batch_size=args.batch_size,
        learning_rate=args.lr,
    )
    train(cfg)


if __name__ == "__main__":
    main()
